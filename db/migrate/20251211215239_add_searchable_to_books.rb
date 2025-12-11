class AddSearchableToBooks < ActiveRecord::Migration[8.1]
  def change
    add_column :books, :searchable, :virtual, type: :tsvector,
      as: "setweight(to_tsvector('simple', title), 'A') || setweight(to_tsvector('simple', author), 'B') || setweight(to_tsvector('simple', genre), 'C')",
      stored: true

    add_index :books, :searchable, using: :gin
  end
end
