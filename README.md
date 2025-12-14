# Library Management System Technical Interview Exercise

## Setup

**Production mode**: Run `docker compose up -d --build`

**Development mode**:

- Start a local postgresql instance: `docker compose up db -d`.
- Install ruby version: `3.4.7`.
- Run `bundle install`.
- Run `db:setup`
- Run `bin/dev`.

Finally navigate to `http://localhost:3000`.

**Tests**: Run `bundle exec rspec`.

## User Story

### 1. Authentication & Accounts
* **As a new user,** I want to create an account as either a "Member" or a "Librarian" so that I can access the appropriate features of the system.
* **As a registered user,** I want to log in with my credentials so the system knows who I am and loads my specific dashboard.
* **As a user,** I want to log out when I’m done so that no one else can access my account on a shared computer.

### 2. Book Management (Librarian Only)
* **As a Librarian,** I want to add a new book to the inventory (including title, author, genre, ISBN, and stock count) so that it is available for members to borrow.
* **As a Librarian,** I want to edit a book's details so that I can correct typos or update the number of available copies.
* **As a Librarian,** I want to delete a book from the system so that I can remove items that are lost or no longer in circulation.

### 3. Discovery (Search)
* **As a User (Member or Librarian),** I want to search for books by title, author, or genre so that I can quickly find specific books without scrolling through the whole list.

### 4. Borrowing & Returning
* **As a Member,** I want to click a "Borrow" button on a book so that I can check it out, provided there is a copy available.
* **As a System,** I want to prevent a Member from borrowing a book they already have checked out so that they don't hoard copies.
* **As a System,** I want to automatically set a due date for 2 weeks from the moment a book is borrowed so that users know when to return it.
* **As a Librarian,** I want to mark a specific book as "Returned" when a member brings it back so that the stock count increases and the member is no longer responsible for it.

### 5. Dashboards

**For Librarians:**
* **As a Librarian,** I want to see a snapshot of library statistics (Total Books, Total Borrowed, Books Due Today) so I can understand the library's current activity level at a glance.
* **As a Librarian,** I want to see a list of members with overdue books so that I can track who is late returning items.

**For Members:**

* **As a Member,** I want to see a list of all the books I currently have checked out so I can keep track of my reading list.
* **As a Member,** I want to see the specific due dates for my borrowed books so I can return them on time.
* **As a Member,** I want to see a visual alert for any books that are overdue so I know which ones to prioritize returning immediately.

## Technical Overview

Backend:

- Ruby Version:  `3.4.7`
- Rails Version: `8.1.1`
- Database: Postgresql 18
- Testing Framework: RSpec
- Authentication: JWT
- Authorization: Role based using Pundit gem
- Full text search: pg_search

Frontend:

- Node Version: `24.11`
- Framework: Vite - ReactJS
- Styling: Tailwind CSS v4
- State Management: React Context + Hooks

## Architecture Patterns

### Authentication Flow

JWT (JSON Web Token) authentication secures all API endpoints. The implementation uses the `jwt` gem with HS256 signing algorithm.

**How It Works:**

1. **Login** (`POST /api/v1/sessions`): User submits email/password → server validates credentials using `has_secure_password` → returns a signed JWT token
2. **Authenticated Requests**: Client includes token in `Authorization: Bearer <token>` header → server decodes and validates → sets `current_user`
3. **Token Expiry**: Tokens expire after 24 hours, requiring re-authentication

**Token Structure:**
```ruby
# Payload contains user_id and expiration
{ user_id: 123, exp: 1702598400 }
```

**Request Flow:**
```
Client                          Server
  |                               |
  |-- POST /sessions (email/pwd)->|
  |                               |-- Validate credentials
  |<-- { token: "eyJ..." } -------|
  |                               |
  |-- GET /books ---------------->|
  |   Authorization: Bearer eyJ...|
  |                               |-- Decode JWT
  |                               |-- Set current_user
  |<-- { books: [...] } ---------|
```

**Protected Endpoints:**
All controllers inherit from `ApplicationController`, which runs `authenticate_user` before every action. Public endpoints (like login/signup) skip this with:
```ruby
skip_before_action :authenticate_user, only: [:create]
```

**Limitations:**
Token invalidation is not implemented server-side. Since JWTs are stateless, a token remains valid until expiration. For immediate invalidation (e.g., logout, password change), a blocklist table could store revoked tokens.

### Authorization Flow

Pundit policies handle role-based authorization for each resource. Each policy class (e.g., `BookPolicy`, `LoanPolicy`) defines what actions each role can perform.

**Base Policy (`ApplicationPolicy`):**
All policies inherit from `ApplicationPolicy`, which denies all actions by default. Each resource policy then explicitly permits specific actions.

**Permission Matrix:**

| Resource | Action | Member | Librarian |
|----------|--------|--------|-----------|
| Books | View/Search | ✅ | ✅ |
| Books | Create/Edit/Delete | ❌ | ✅ |
| Loans | Borrow (create) | ✅ | ❌ |
| Loans | Return (update) | ❌ | ✅ |
| Loans | View own | ✅ | ✅ |
| Loans | View all | ❌ | ✅ |
| Stats | View dashboard | ❌ | ✅ |

**Scoped Queries:**
The `LoanPolicy::Scope` automatically filters records based on the user's role:
- **Librarians** see all loans in the system
- **Members** only see their own loans

This prevents data leakage and ensures users can only access records they're authorized to view.

**Usage in Controllers:**
```ruby
# Check action permission
authorize @book

# Scope queries to authorized records
policy_scope(Loan)
```

### Full-Text Search

Full-text search allows users to find books using a single query field that searches across title, author, and genre simultaneously. This is implemented using PostgreSQL's native `tsvector` with the `pg_search` gem.

**How It Works:**

1. **Virtual Stored Column**: A `searchable` column stores pre-computed tsvector data, updated automatically when the book record changes
2. **Weighted Search**: Fields are weighted for relevance ranking:
   - **Weight A (highest)**: Title — exact title matches rank highest
   - **Weight B**: Author — author matches rank second
   - **Weight C (lowest)**: Genre — genre matches rank last
3. **GIN Index**: A Generalized Inverted Index enables fast lookups on the tsvector column

**Database Implementation:**
```sql
-- Virtual stored column with weighted tsvector
searchable tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', title), 'A') ||
  setweight(to_tsvector('simple', author), 'B') ||
  setweight(to_tsvector('simple', genre), 'C')
) STORED

-- GIN index for fast full-text queries
CREATE INDEX index_books_on_searchable ON books USING gin(searchable)
```

**Model Usage:**
```ruby
# Search with prefix matching (e.g., "Tolk" matches "Tolkien")
Book.search_all("tolkien fantasy")

# Combined with other scopes
Book.search_all("mystery").where("total_copies > 0")
```

**Search Features:**

- **Prefix matching**: "Tolk" matches "Tolkien" (enabled via `prefix: true`)
- **Multi-word queries**: "tolkien fantasy" finds books matching both terms
- **Ranked results**: Results are ordered by relevance based on weights
- **Language-agnostic**: Uses 'simple' dictionary (no stemming), suitable for names and titles

### Error Handling

Global exception handling in `ApplicationController` provides consistent JSON error responses across all API endpoints. This approach allows controllers to focus on the happy path while exceptions bubble up to centralized handlers.

**Exception Handlers:**

| Exception | HTTP Status | Response |
|-----------|-------------|----------|
| `ActiveRecord::RecordInvalid` | 422 Unprocessable Content | `{ errors: ["Title can't be blank", ...] }` |
| `Pundit::NotAuthorizedError` | 403 Forbidden | `{ error: "You are not authorized..." }` |
| JWT decode failure | 401 Unauthorized | `{ error: "Unauthorized" }` |

**Benefits:**
- **Fail-fast controllers**: Use `create!` and `update!` instead of checking return values
- **Consistent API responses**: All errors follow the same JSON structure
- **No try/catch noise**: Controllers stay clean and readable
- **Single source of truth**: Error formatting logic lives in one place

**Controller Example:**
```ruby
# Clean controller code - exceptions handled globally
def create
  @book = Book.new(book_params)
  authorize @book
  @book.save!  # Raises RecordInvalid if validation fails
  render json: @book, status: :created
end
```

### JSON Responses Serialization

Blueprinter provides a declarative DSL for serializing Ruby objects to JSON. Combined with the Oj gem for fast JSON encoding, this approach offers clean, maintainable serialization with excellent performance.

**Benefits over `as_json` / Jbuilder:**

- **Explicit field selection**: Only specified fields are serialized (no accidental data leaks)
- **Reusable views**: Define once, use across controllers
- **Computed fields**: Add virtual attributes without polluting models
- **Nested associations**: Compose blueprints for related objects
- **Performance**: Oj generator is significantly faster than stdlib JSON
- **Maintainability**: Clear separation of serialization logic from business logic
- **Data loading**: Supports lazy loading and avoids N+1 queries with associations

### Vite + Rails Integration

The `vite_rails` gem replaces the traditional Rails asset pipeline (Sprockets/Propshaft) with Vite for modern frontend development. This provides significant advantages when building React applications within Rails.

**Why Vite over Rails Asset Pipeline:**

| Feature | Vite | Sprockets/Propshaft |
|---------|------|---------------------|
| Dev server startup | ~300ms | Seconds to minutes |
| Hot Module Replacement | ✅ Native | ❌ Full page reload |
| TypeScript/JSX | ✅ Native | Requires gems/config |
| Tree shaking | ✅ Automatic | ❌ Limited |
| Code splitting | ✅ Automatic | Manual configuration |
| Modern ES modules | ✅ Native | Requires transpilation |

**Development Experience:**
- **Instant HMR**: React components update in the browser without losing state
- **Fast Refresh**: Preserves component state during edits (no more losing form data)
- **Native ESM**: No bundling during development — modules load directly in the browser
- **Error Overlay**: Syntax and runtime errors display directly in the browser

**Production Optimizations:**
- **Rollup bundling**: Efficient production builds with tree shaking and minification
- **Asset fingerprinting**: Automatic cache-busting for deployed assets
- **CSS extraction**: Tailwind CSS is extracted and optimized for production

**File Structure (View-Based):**
```
app/frontend/
├── entrypoints/
├── components/
├── contexts/
├── services/
├── utils/
└── views/
    ├── Auth/
    │   ├── components/
    │   ├── hooks/
    │   └── services/
    ├── Books/
    │   ├── components/
    │   ├── hooks/
    │   └── services/
    ├── Dashboard/
    │   ├── components/
    │   ├── hooks/
    │   └── services/
    ├── Layout/
    │   ├── components/
    │   ├── hooks/
    │   └── services/
    └── Loans/
        ├── components/
        ├── hooks/
        └── services/
```

This setup enables a modern React SPA experience while maintaining Rails conventions for routing, API, and server-side concerns.

### Notes

- `.key` files are commented out in .gitignore on purpose for convenience to allow sharing credentials in this exercise context.


## Task Management Promt

Repo available at: https://github.com/jvalenciag/task_management_ai_generated

With clean new rails project, in planning mode I prompted Copilot(Claude-Opus) with:

```
This is a task management system, create a new set of RESTful API endpoints to handle CRUD operations of tasks. Each task has an asociated user(Create a basic user model), title, description, status, and due_date attributes.
Use rspec to create a integration spec suit for each request.
Ask me any question you have related to this implementation.
```

After providing some clarifications about authentication, status values, serailization, and error handling, and validations, it generated [the plan in `plan-taskCrudApi.prompt.md`](plan-taskCrudApi.prompt.md). 

### Task Management API Implementation Steps

After reviewing and approving the plan, I prompted it to generate the code in implementation mode.

#### Step 1: Add pagy to Gemfile

Add this line after `gem "image_processing"`:

```ruby
# Pagination for API
gem "pagy", "~> 9.0"
```

Then run:
```bash
bundle install
rails generate rspec:install
```

---

#### Step 2: Generate User model

```bash
rails generate model User name:string email:string api_key:string:uniq --no-test-framework
```

Update **user.rb**:
```ruby
class User < ApplicationRecord
  has_secure_token :api_key

  has_many :tasks, dependent: :destroy

  validates :name, presence: true
  validates :email, presence: true, uniqueness: true
end
```

---

#### Step 3: Generate Task model

```bash
rails generate model Task title:string description:text status:integer due_date:datetime user:references --no-test-framework
```

Update **task.rb**:
```ruby
class Task < ApplicationRecord
  belongs_to :user

  enum :status, { pending: 0, in_progress: 1, completed: 2, cancelled: 3 }

  validates :title, presence: true
  validates :status, presence: true
  validates :due_date, presence: true
  validate :due_date_must_be_in_future, on: :create

  private

  def due_date_must_be_in_future
    return if due_date.blank?

    if due_date <= Time.current
      errors.add(:due_date, "must be in the future")
    end
  end
end
```

---

#### Step 4: Create Pagy initializer

Create **config/initializers/pagy.rb**:
```ruby
require "pagy/extras/metadata"

Pagy::DEFAULT[:limit] = 20
```

---

#### Step 5: Update ApplicationController

**application_controller.rb**:
```ruby
class ApplicationController < ActionController::API
  include ActionController::HttpAuthentication::Token::ControllerMethods
  include Pagy::Backend

  before_action :authenticate_with_api_key

  private

  def authenticate_with_api_key
    authenticate_or_request_with_http_token do |token, _options|
      @current_user = User.find_by(api_key: token)
    end
  end

  def current_user
    @current_user
  end

  def request_http_token_authentication(realm = "Application", message = nil)
    render json: { error: "Unauthorized" }, status: :unauthorized
  end
end
```

---

#### Step 6: Create TasksController

**app/controllers/tasks_controller.rb**:
```ruby
class TasksController < ApplicationController
  before_action :set_task, only: [ :show, :update, :destroy ]

  # GET /tasks
  def index
    @pagy, @tasks = pagy(current_user.tasks)
    render json: {
      tasks: @tasks,
      pagination: {
        page: @pagy.page,
        items: @pagy.limit,
        count: @pagy.count,
        pages: @pagy.pages
      }
    }
  end

  # GET /tasks/:id
  def show
    render json: @task
  end

  # POST /tasks
  def create
    @task = current_user.tasks.build(task_params)

    if @task.save
      render json: @task, status: :created, location: @task
    else
      render json: { errors: @task.errors }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /tasks/:id
  def update
    if @task.update(task_params)
      render json: @task
    else
      render json: { errors: @task.errors }, status: :unprocessable_entity
    end
  end

  # DELETE /tasks/:id
  def destroy
    @task.destroy!
    head :no_content
  end

  private

  def set_task
    @task = current_user.tasks.find_by(id: params[:id])
    render json: { error: "Task not found" }, status: :not_found unless @task
  end

  def task_params
    params.require(:task).permit(:title, :description, :status, :due_date)
  end
end
```

---

#### Step 7: Define routes

**routes.rb**:
```ruby
Rails.application.routes.draw do
  resources :tasks

  get "up" => "rails/health#show", as: :rails_health_check
end
```

---

#### Step 8: Create RSpec request specs

**spec/requests/tasks_spec.rb**:
```ruby
require "rails_helper"

RSpec.describe "Tasks API", type: :request do
  let(:user) { User.create!(name: "Test User", email: "test@example.com") }
  let(:other_user) { User.create!(name: "Other User", email: "other@example.com") }
  let(:auth_headers) { { "Authorization" => "Bearer #{user.api_key}" } }
  let(:invalid_headers) { { "Authorization" => "Bearer invalid_token" } }

  let(:valid_attributes) do
    {
      title: "Complete project",
      description: "Finish the task management API",
      status: "pending",
      due_date: 1.week.from_now
    }
  end

  let(:invalid_attributes) do
    {
      title: "",
      description: "Missing title",
      status: "pending",
      due_date: 1.week.from_now
    }
  end

  describe "Authentication" do
    context "without authentication" do
      it "returns unauthorized status" do
        get "/tasks"
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "with invalid API key" do
      it "returns unauthorized status" do
        get "/tasks", headers: invalid_headers
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "with valid API key" do
      it "allows access to the resource" do
        get "/tasks", headers: auth_headers
        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "GET /tasks" do
    before do
      user.tasks.create!(valid_attributes)
      user.tasks.create!(valid_attributes.merge(title: "Another task"))
    end

    it "returns all tasks for the authenticated user" do
      get "/tasks", headers: auth_headers

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["tasks"].size).to eq(2)
    end

    it "includes pagination metadata" do
      get "/tasks", headers: auth_headers

      json = JSON.parse(response.body)
      expect(json["pagination"]).to include("page", "items", "count", "pages")
      expect(json["pagination"]["count"]).to eq(2)
    end

    it "does not return tasks from other users" do
      other_user.tasks.create!(valid_attributes.merge(title: "Other user task"))

      get "/tasks", headers: auth_headers

      json = JSON.parse(response.body)
      expect(json["tasks"].size).to eq(2)
      expect(json["tasks"].map { |t| t["title"] }).not_to include("Other user task")
    end

    it "paginates results" do
      18.times { |i| user.tasks.create!(valid_attributes.merge(title: "Task #{i}")) }

      get "/tasks", params: { page: 1 }, headers: auth_headers
      json = JSON.parse(response.body)
      expect(json["tasks"].size).to eq(20)
      expect(json["pagination"]["pages"]).to eq(1)
    end
  end

  describe "GET /tasks/:id" do
    let!(:task) { user.tasks.create!(valid_attributes) }

    context "when the task exists and belongs to the user" do
      it "returns the task" do
        get "/tasks/#{task.id}", headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)["title"]).to eq("Complete project")
      end
    end

    context "when the task does not exist" do
      it "returns not found status" do
        get "/tasks/99999", headers: auth_headers

        expect(response).to have_http_status(:not_found)
        expect(JSON.parse(response.body)["error"]).to eq("Task not found")
      end
    end

    context "when the task belongs to another user" do
      let!(:other_task) { other_user.tasks.create!(valid_attributes.merge(title: "Secret task")) }

      it "returns not found status (hides existence)" do
        get "/tasks/#{other_task.id}", headers: auth_headers

        expect(response).to have_http_status(:not_found)
        expect(JSON.parse(response.body)["error"]).to eq("Task not found")
      end
    end
  end

  describe "POST /tasks" do
    context "with valid parameters" do
      it "creates a new task" do
        expect {
          post "/tasks", params: { task: valid_attributes }, headers: auth_headers
        }.to change(Task, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it "returns the created task" do
        post "/tasks", params: { task: valid_attributes }, headers: auth_headers

        expect(JSON.parse(response.body)["title"]).to eq("Complete project")
        expect(JSON.parse(response.body)["status"]).to eq("pending")
      end

      it "associates the task with the authenticated user" do
        post "/tasks", params: { task: valid_attributes }, headers: auth_headers

        expect(Task.last.user).to eq(user)
      end
    end

    context "with invalid parameters" do
      it "does not create a new task" do
        expect {
          post "/tasks", params: { task: invalid_attributes }, headers: auth_headers
        }.not_to change(Task, :count)

        expect(response).to have_http_status(:unprocessable_entity)
      end

      it "returns validation errors for missing title" do
        post "/tasks", params: { task: invalid_attributes }, headers: auth_headers

        expect(JSON.parse(response.body)["errors"]["title"]).to include("can't be blank")
      end

      it "returns validation errors for past due date" do
        post "/tasks", params: { task: valid_attributes.merge(due_date: 1.day.ago) }, headers: auth_headers

        expect(response).to have_http_status(:unprocessable_entity)
        expect(JSON.parse(response.body)["errors"]["due_date"]).to include("must be in the future")
      end

      it "returns validation errors for missing status" do
        post "/tasks", params: { task: valid_attributes.merge(status: nil) }, headers: auth_headers

        expect(response).to have_http_status(:unprocessable_entity)
        expect(JSON.parse(response.body)["errors"]["status"]).to include("can't be blank")
      end
    end

    context "with all status values" do
      %w[pending in_progress completed cancelled].each do |status|
        it "accepts status '#{status}'" do
          post "/tasks", params: { task: valid_attributes.merge(status: status) }, headers: auth_headers

          expect(response).to have_http_status(:created)
          expect(JSON.parse(response.body)["status"]).to eq(status)
        end
      end
    end
  end

  describe "PATCH /tasks/:id" do
    let!(:task) { user.tasks.create!(valid_attributes) }

    context "with valid parameters" do
      it "updates the task" do
        patch "/tasks/#{task.id}", params: { task: { title: "Updated title" } }, headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)["title"]).to eq("Updated title")
      end

      it "updates the status" do
        patch "/tasks/#{task.id}", params: { task: { status: "completed" } }, headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)["status"]).to eq("completed")
      end
    end

    context "with invalid parameters" do
      it "returns validation errors" do
        patch "/tasks/#{task.id}", params: { task: { title: "" } }, headers: auth_headers

        expect(response).to have_http_status(:unprocessable_entity)
        expect(JSON.parse(response.body)["errors"]["title"]).to include("can't be blank")
      end
    end

    context "when the task does not exist" do
      it "returns not found status" do
        patch "/tasks/99999", params: { task: { title: "Updated" } }, headers: auth_headers

        expect(response).to have_http_status(:not_found)
      end
    end

    context "when the task belongs to another user" do
      let!(:other_task) { other_user.tasks.create!(valid_attributes) }

      it "returns not found status (hides existence)" do
        patch "/tasks/#{other_task.id}", params: { task: { title: "Hacked!" } }, headers: auth_headers

        expect(response).to have_http_status(:not_found)
        expect(other_task.reload.title).to eq("Complete project")
      end
    end
  end

  describe "DELETE /tasks/:id" do
    let!(:task) { user.tasks.create!(valid_attributes) }

    context "when the task exists and belongs to the user" do
      it "deletes the task" do
        expect {
          delete "/tasks/#{task.id}", headers: auth_headers
        }.to change(Task, :count).by(-1)

        expect(response).to have_http_status(:no_content)
      end
    end

    context "when the task does not exist" do
      it "returns not found status" do
        delete "/tasks/99999", headers: auth_headers

        expect(response).to have_http_status(:not_found)
      end
    end

    context "when the task belongs to another user" do
      let!(:other_task) { other_user.tasks.create!(valid_attributes) }

      it "returns not found status and does not delete" do
        expect {
          delete "/tasks/#{other_task.id}", headers: auth_headers
        }.not_to change(Task, :count)

        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
```

---

#### Step 9: Run migrations and tests

```bash
rails db:migrate
bundle exec rspec spec/requests/tasks_spec.rb --format documentation
```

---

Would you like me to enable editing tools so I can apply these changes directly?

### Files Created/Modified

| File | Description |
|------|-------------|
| Gemfile | Added `rspec-rails` and uncommented `bcrypt` |
| user.rb | User model with `has_secure_token :api_key` |
| task.rb | Task model with enum status and validations |
| application_controller.rb | API key authentication via Bearer token |
| tasks_controller.rb | Full CRUD operations for tasks |
| routes.rb | Added `resources :tasks` |
| tasks_spec.rb | 27 integration tests |

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List all tasks for authenticated user |
| GET | `/tasks/:id` | Show a specific task |
| POST | `/tasks` | Create a new task |
| PATCH/PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

### Usage

```bash
# Create a user (in rails console)
user = User.create!(name: "John", email: "john@example.com")
user.api_key  # => "abc123..."

# Make API requests with Bearer token
curl -H "Authorization: Bearer abc123..." http://localhost:3000/tasks
```

### 1. Validating AI Suggestions

**Incremental testing**: Ran `rails s` after each major change to verify the endpoints added still worked.

**Code review before applying**: Examined generated code for dependencies and Rails conventions before accepting changes.

### 2. Corrections Made

Updated implementation plan according which validations to add, error handling approach, and pagination strategy.

### 3. Edge Cases & Security

Identified and addressed the following concerns:

| Concern | Implementation |
|---------|----------------|
| **Task ownership** | Scoped all queries to `current_user.tasks` - users can only access their own tasks |
| **Information hiding** | Return `404 Not Found` for other users' tasks (not `403 Forbidden`) to hide existence |
| **Future date validation** | Custom validator only runs `on: :create` to allow updating tasks with past due dates |
| **Enum validation** | Rails enum raises `ArgumentError` for invalid values; status presence validation ensures it's not blank |
| **API key generation** | Uses `has_secure_token` which generates cryptographically secure 24-character tokens |

### 4. Code Quality Assessment

Ensured adherence to Rails best practices and idiomatic patterns:

**Idiomatic patterns used:**
- Rails `enum :status, { ... }` syntax (Rails 7+ style)
- `before_action` callbacks for DRY authentication and resource loading
- `current_user.tasks.build(...)` for proper association building
- Pagy's `@pagy, @tasks = pagy(...)` tuple pattern
- RESTful controller actions with appropriate HTTP status codes (`:created`, `:no_content`, `:unprocessable_entity`)

**Performance considerations:**
- Database indexes on `api_key` (unique) and `user_id` (foreign key)
- Pagination defaults to 20 items per page to limit response size
- `find_by` instead of `find` to avoid exceptions and allow custom 404 handling
