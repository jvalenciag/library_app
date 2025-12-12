FactoryBot.define do
  factory :user do
    username { "User001" }
    password { "test.1234" }
    email { "user001@example.com" }
    role { "member" }

    trait :librarian do
      role { "librarian" }
    end
  end
end
