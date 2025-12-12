class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :username, :role, :email
end
