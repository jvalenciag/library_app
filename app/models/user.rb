class User < ApplicationRecord
  enum :role, { admin: 0, librarian: 1, member: 2, guest: 3 }

  has_secure_password
  validates :username, uniqueness: true, presence: true
  validates :email, uniqueness: true, presence: true
end
