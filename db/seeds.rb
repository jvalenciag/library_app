# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

puts "Seeding users and books..."

User.create!(
  username: "librarian_user",
  email: "librarian@example.com",
  password: "Pass.1234",
  role: "librarian"
)

User.create!(
  username: "member_user",
  email: "user@example.com",
  password: "Pass.1234",
  role: "member"
)

BOOK_SEED_COUNT = 50

BOOK_SEED_COUNT.times do |i|
  Book.create!(
    isbn: Faker::Code.unique.isbn,
    title: Faker::Book.title,
    author: Faker::Book.author,
    genre: Faker::Book.genre,
    publisher: Faker::Book.publisher,
    year_of_publication: rand(1900..2023),
    total_copies: rand(1..10),
  )
end
