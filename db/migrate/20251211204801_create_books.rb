class CreateBooks < ActiveRecord::Migration[8.1]
  def change
    create_table :books do |t|
      t.string :isbn
      t.string :title
      t.string :author
      t.string :genre
      t.string :publisher
      t.integer :year_of_publication
      t.integer :total_copies

      t.index :isbn, unique: true

      t.timestamps
    end
  end
end
