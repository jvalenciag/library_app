class Book < ApplicationRecord
  validates :isbn, :title, :author, :genre, :total_copies, presence: true
  validates :total_copies, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :isbn, uniqueness: true
end
