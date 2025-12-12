class API::V1::BooksController < ApplicationController
  def index
    authorize Book
    if params[:query].present?
      @books = Book.search_all(params[:query])
    else
      @books = Book.all
    end

    # TODO: Add pagination

    render json: { books: @books }
  end

  def show
    @book = Book.find(params[:id])
    authorize @book
    render json: { book: @book }
  end

  def create
    authorize Book
    @book = Book.create!(book_params)

    render json: { book: @book }, status: :created
  end

  def update
    @book = Book.find(params[:id])
    authorize @book
    @book.update!(book_params)
  end

  def destroy
    @book = Book.find(params[:id])
    authorize @book
    @book.destroy!
  end

  def book_params
    params.require(:book).permit(:isbn, :title, :author, :genre, :publisher, :year_of_publication, :total_copies)
  end
end
