class API::V1::StatsController < ApplicationController
  def show
    authorize :stats, :show?

    today = Date.current

    @stats = {
      total_books: Book.count,
      total_copies: Book.sum(:total_copies),
      active_loans: Loan.active.count,
      books_due_today: Loan.active.where(due_date: today.beginning_of_day..today.end_of_day).includes(:book, :user),
      overdue_loans: Loan.overdue.includes(:book, :user)
    }

    render json: {
      stats: {
        total_books: @stats[:total_books],
        total_copies: @stats[:total_copies],
        active_loans: @stats[:active_loans],
        books_due_today: @stats[:books_due_today].map { |l| loan_json(l) },
        overdue_loans: @stats[:overdue_loans].map { |l| loan_json(l) }
      }
    }
  end

  private

  def loan_json(loan)
    {
      id: loan.id,
      due_date: loan.due_date,
      created_at: loan.created_at,
      book: { id: loan.book.id, title: loan.book.title, author: loan.book.author },
      user: { id: loan.user.id, username: loan.user.username, email: loan.user.email }
    }
  end
end
