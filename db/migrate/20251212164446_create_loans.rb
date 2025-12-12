class CreateLoans < ActiveRecord::Migration[8.1]
  def change
    create_table :loans do |t|
      t.references :user, null: false, foreign_key: true
      t.references :book, null: false, foreign_key: true
      t.datetime :due_date, null: false
      t.datetime :returned_at

      t.timestamps
    end

    add_index :loans, [:user_id, :book_id, :returned_at], name: 'index_active_loans'
    add_index :loans, [:user_id, :book_id], unique: true, where: 'returned_at IS NULL', name: 'index_unique_active_loan_per_user_book'
  end
end
