FactoryBot.define do
  factory :book do
    isbn { Faker::Code.unique.isbn }
    title { Faker::Book.title }
    author { Faker::Book.author }
    genre { Faker::Book.genre }
    total_copies { 5 }
  end
end
