FactoryBot.define do
  factory :user do
    sequence(:username) { |n| "User#{n.to_s.rjust(3, '0')}" }
    password { "test.1234" }
    sequence(:email) { |n| "user#{n.to_s.rjust(3, '0')}@example.com" }
    role { "member" }

    trait :librarian do
      role { "librarian" }
    end

    trait :member do
      role { "member" }
    end
  end
end
