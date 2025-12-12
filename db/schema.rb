# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2025_12_12_164446) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "books", force: :cascade do |t|
    t.string "author"
    t.datetime "created_at", null: false
    t.string "genre"
    t.string "isbn"
    t.string "publisher"
    t.virtual "searchable", type: :tsvector, as: "((setweight(to_tsvector('simple'::regconfig, (title)::text), 'A'::\"char\") || setweight(to_tsvector('simple'::regconfig, (author)::text), 'B'::\"char\")) || setweight(to_tsvector('simple'::regconfig, (genre)::text), 'C'::\"char\"))", stored: true
    t.string "title"
    t.integer "total_copies"
    t.datetime "updated_at", null: false
    t.integer "year_of_publication"
    t.index ["isbn"], name: "index_books_on_isbn", unique: true
    t.index ["searchable"], name: "index_books_on_searchable", using: :gin
  end

  create_table "loans", force: :cascade do |t|
    t.bigint "book_id", null: false
    t.datetime "created_at", null: false
    t.datetime "due_date", null: false
    t.datetime "returned_at"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["book_id"], name: "index_loans_on_book_id"
    t.index ["user_id", "book_id", "returned_at"], name: "index_active_loans"
    t.index ["user_id", "book_id"], name: "index_unique_active_loan_per_user_book", unique: true, where: "(returned_at IS NULL)"
    t.index ["user_id"], name: "index_loans_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "password_digest"
    t.integer "role"
    t.datetime "updated_at", null: false
    t.string "username"
  end

  add_foreign_key "loans", "books"
  add_foreign_key "loans", "users"
end
