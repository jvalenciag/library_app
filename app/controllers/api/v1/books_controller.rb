class API::V1::BooksController < ApplicationController
  def index
    authorize Book
    if params[:query].present?
      @books = Book.search_all(params[:query]).reorder("")
    else
      @books = Book.all
    end
    @books = @books.left_outer_joins(:active_loans)
      .select("books.*, COUNT(loans.id) AS active_loans_count")
      .group("books.id")

    # TODO: Add pagination

    render json: BookBlueprint.render(@books, root: :books, view: :with_availability)
  end

  def show
    @book = Book.find(params[:id])
    authorize @book
    render json: BookBlueprint.render(@book, root: :book)
  end

  def create
    authorize Book
    @book = Book.create!(book_params)

    render json: BookBlueprint.render(@book, root: :book), status: :created
  end

  def update
    @book = Book.find(params[:id])
    authorize @book
    @book.update!(book_params)
    head :no_content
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
