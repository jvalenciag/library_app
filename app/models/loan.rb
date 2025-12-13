class Loan < ApplicationRecord
  belongs_to :user
  belongs_to :book

  scope :active, -> { where(returned_at: nil) }
  scope :returned, -> { where.not(returned_at: nil) }
  scope :overdue, -> { active.where("due_date < ?", Time.current) }

  validates :due_date, presence: true
  validate :user_can_borrow, on: :create
  validate :book_available, on: :create

  before_validation :set_due_date, on: :create

  private

  def book_available
    errors.add(:book, "is not available") if book&.available_copies&.zero?
  end

  def user_can_borrow
    if user && user.loans.active.where(book: book).any?
      errors.add(:user, "has already borrowed this book")
    end
  end

  def set_due_date
    self.due_date ||= default_days_for_loan.days.from_now.end_of_day
  end

  def default_days_for_loan
    ENV.fetch("DEFAULT_DAYS_FOR_LOAN", 14).to_i
  end
end
