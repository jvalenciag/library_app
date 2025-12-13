class LoanBlueprint < Blueprinter::Base
  identifier :id

  fields :user_id, :book_id, :due_date, :returned_at, :created_at, :updated_at

  association :user, blueprint: UserBlueprint
  association :book, blueprint: BookBlueprint

  field :overdue do |loan, _options|
    loan.due_date.end_of_day < Time.current && loan.returned_at.nil?
  end
end
