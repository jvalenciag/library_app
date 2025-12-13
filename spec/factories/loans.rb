FactoryBot.define do
  factory :loan do
    association :user
    association :book

    trait :returned do
      returned_at { 1.day.ago }
    end

    trait :overdue do
      due_date { 3.days.ago }
      returned_at { nil }
    end

    trait :due_today do
      due_date { Time.current.end_of_day }
    end
  end
end
