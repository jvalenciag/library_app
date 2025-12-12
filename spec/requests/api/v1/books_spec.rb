require 'rails_helper'

RSpec.describe "API::V1::Books", type: :request do
  let(:user) { create(:user, :member) }
  before(:each) { sign_in(user) }

  describe "GET /api/v1/books" do
    let!(:book1) { create(:book, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction") }
    let!(:book2) { create(:book, title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction") }
    let!(:book3) { create(:book, title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science") }

    context "without query parameter" do
      it "returns all books" do
        get api_v1_books_path

        expect(response).to have_http_status(:ok)
        json_response = JSON.parse(response.body)
        expect(json_response['books'].length).to eq(3)
      end
    end

    context "with query parameter" do
      it "returns books matching the query" do
        get api_v1_books_path, params: { query: "Fiction" }

        expect(response).to have_http_status(:ok)
        json_response = JSON.parse(response.body)
        expect(json_response['books'].length).to eq(2)
        titles = json_response['books'].map { |b| b['title'] }
        expect(titles).to include("The Great Gatsby", "To Kill a Mockingbird")
      end
    end
  end

  describe "GET /api/v1/books/:id" do
    let(:book) { create(:book, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction") }

    it "returns the book details" do
      get api_v1_book_path(book)

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)
      expect(json_response['book']['title']).to eq("The Great Gatsby")
      expect(json_response['book']['author']).to eq("F. Scott Fitzgerald")
      expect(json_response['book']['id']).to eq(book.id)
    end
  end

  describe "POST /api/v1/books" do
    let(:user) { create(:user, :librarian) }

    context "with valid parameters" do
      let(:valid_params) do
        {
          book: attributes_for(:book,
            isbn: "9780141182636",
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
          )
        }
      end

      it "creates a new book", :aggregate_failures do
        expect {
          post api_v1_books_path, params: valid_params
        }.to change(Book, :count).by(1)

        expect(response).to have_http_status(:created)
        json_response = JSON.parse(response.body)
        expect(json_response['book']['title']).to eq("1984")
      end
    end

    context "with member user" do
      let(:user) { create(:user, :member) }

      it "returns books matching the query" do
        post api_v1_books_path, params: {}
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "PUT /api/v1/books/:id" do
    let(:user) { create(:user, :librarian) }
    let(:book) { create(:book) }

    context "with valid parameters" do
      let(:valid_params) do
        {
          book: attributes_for(:book,
            isbn: "9780141182636",
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
          )
        }
      end

      it "updates the book", :aggregate_failures do
        put api_v1_book_path(book), params: valid_params

        expect(response).to have_http_status(:no_content)
        expect(book.reload.title).to eq("1984")
      end
    end

    context "with member user" do
      let(:user) { create(:user, :member) }

      it "returns books matching the query" do
        put api_v1_book_path(book), params: {}
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "DELETE /api/v1/books/:id" do
    let(:user) { create(:user, :librarian) }
    let(:book) { create(:book) }

    context "with librarian user" do
      it "deletes the book", :aggregate_failures do
        delete api_v1_book_path(book)

        expect(response).to have_http_status(:no_content)
        expect { book.reload }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context "with member user" do
      let(:user) { create(:user, :member) }

      it "returns books matching the query" do
        delete api_v1_book_path(book)
        expect(response).to have_http_status(:forbidden)
      end
    end
  end
end
