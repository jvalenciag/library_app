class API::V1::LoansController < ApplicationController
  def index
    authorize Loan
    @loans = policy_scope(Loan).includes(:book, :user).order(created_at: :desc)

    render json: LoanBlueprint.render(@loans, root: :loans)
  end

  def create
    authorize Loan
    @book = Book.find(params[:book_id])

    @loan = Loan.create!(
      user: current_user,
      book: @book
    )

    render json: LoanBlueprint.render(@loan, root: :loan), status: :created
  end

  def update
    @loan = Loan.find(params[:id])
    authorize @loan

    if @loan.returned_at.nil?
      @loan.update!(returned_at: Time.current)
      render json: LoanBlueprint.render(@loan, root: :loan)
    else
      render json: { error: "Book already returned" }, status: :unprocessable_content
    end
  end
end
