class Loan < ApplicationRecord
  belongs_to :user
  belongs_to :book

  scope :active, -> { where(returned_at: nil) }
  scope :returned, -> { where.not(returned_at: nil) }
  scope :overdue, -> { active.where('due_date < ?', Time.current) }

  validates :due_date, presence: true
  validate :book_available, on: :create

  before_validation :set_due_date, on: :create

  private

  def book_available
    errors.add(:book, 'is not available') if book&.available_copies&.zero?
  end

  def set_due_date
    self.due_date ||= 14.days.from_now
  end
end
