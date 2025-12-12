class User < ApplicationRecord
  enum :role, { admin: 0, librarian: 1, member: 2, guest: 3 }

  has_secure_password
  has_many :loans
  has_many :borrowed_books, through: :loans, source: :book

  validates :email, :username, uniqueness: true, presence: true
end
