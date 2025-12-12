class BookBlueprint < Blueprinter::Base
  identifier :id

  fields :isbn, :title, :author, :genre, :publisher, :year_of_publication, :total_copies, :available_copies
end
