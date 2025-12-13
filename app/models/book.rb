class Book < ApplicationRecord
  include PgSearch::Model
  pg_search_scope :search_all,
    against: [ :title, :author, :genre ],
    using: {
      tsearch: {
        tsvector_column: "searchable",
        prefix: true
      }
    }

  has_many :loans
  has_many :active_loans, -> { active }, class_name: "Loan"

  validates :isbn, :title, :author, :genre, :total_copies, presence: true
  validates :total_copies, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :isbn, uniqueness: true

  def available_copies
    total_copies - (attributes["active_loans_count"] || loans.active.count)
  end
end
