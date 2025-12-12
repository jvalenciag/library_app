class API::V1::LoansController < ApplicationController
  def index
    authorize Loan
    @loans = policy_scope(Loan).includes(:book, :user).order(created_at: :desc)

    render json: LoanBlueprint.render(@loans, root: :loans)
  end

  def create
    authorize Loan
    @book = Book.find(params[:book_id])

    @loan = Loan.new(
      user: current_user,
      book: @book
    )

    if @loan.save
      render json: LoanBlueprint.render(@loan, root: :loan), status: :created
    else
      render json: { errors: @loan.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    @loan = Loan.find(params[:id])
    authorize @loan

    if @loan.returned_at.nil?
      @loan.update!(returned_at: Time.current)
      render json: LoanBlueprint.render(@loan, root: :loan)
    else
      render json: { error: "Book already returned" }, status: :unprocessable_entity
    end
  end
end
