FactoryBot.define do
  factory :user do
    username { "User001" }
    password { "test.1234" }
    email { "user001@example.com" }
    role { "member" }
  end
end
