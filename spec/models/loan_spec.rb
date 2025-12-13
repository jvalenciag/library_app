require 'rails_helper'

RSpec.describe Loan, type: :model do
  subject { build(:loan) }

  describe 'associations' do
    it { is_expected.to belong_to(:user) }
    it { is_expected.to belong_to(:book) }
  end

  describe 'validations' do
    let(:user) { User.create!(username: 'testuser', email: 'test@example.com', password: 'password', role: :member) }
    let(:book) { Book.create!(isbn: '1234567890', title: 'Test Book', author: 'Test Author', genre: 'Fiction', total_copies: 2) }

    subject { Loan.new(user: user, book: book) }

    it 'validates presence of due_date after callbacks' do
      loan = Loan.new(user: user, book: book)
      loan.due_date = nil
      loan.valid?
      expect(loan.due_date).not_to be_nil
    end
  end

  describe 'scopes' do
    let(:user) { User.create!(username: 'testuser', email: 'test@example.com', password: 'password', role: :member) }
    let(:book) { Book.create!(isbn: '1234567890', title: 'Test Book', author: 'Test Author', genre: 'Fiction', total_copies: 2) }

    before do
      @active_loan = Loan.create!(user: user, book: book, due_date: 7.days.from_now)
      @returned_loan = Loan.create!(user: user, book: Book.create!(isbn: '0987654321', title: 'Another Book', author: 'Another Author', genre: 'Fiction', total_copies: 1), due_date: 7.days.ago, returned_at: 1.day.ago)
      @overdue_loan = Loan.create!(user: user, book: Book.create!(isbn: '1111111111', title: 'Overdue Book', author: 'Author', genre: 'Fiction', total_copies: 1), due_date: 2.days.ago)
    end

    it 'returns active loans' do
      expect(Loan.active).to include(@active_loan, @overdue_loan)
      expect(Loan.active).not_to include(@returned_loan)
    end

    it 'returns returned loans' do
      expect(Loan.returned).to include(@returned_loan)
      expect(Loan.returned).not_to include(@active_loan, @overdue_loan)
    end

    it 'returns overdue loans' do
      expect(Loan.overdue).to include(@overdue_loan)
      expect(Loan.overdue).not_to include(@active_loan, @returned_loan)
    end
  end

  describe '#set_due_date' do
    let(:user) { User.create!(username: 'testuser', email: 'test@example.com', password: 'password', role: :member) }
    let(:book) { Book.create!(isbn: '1234567890', title: 'Test Book', author: 'Test Author', genre: 'Fiction', total_copies: 2) }

    it 'sets due_date to 14 days from now by default' do
      loan = Loan.new(user: user, book: book)
      loan.valid?
      expect(loan.due_date).to be_within(1.second).of(14.days.from_now.end_of_day)
    end

    it 'does not override manually set due_date' do
      custom_date = 7.days.from_now
      loan = Loan.new(user: user, book: book, due_date: custom_date)
      loan.valid?
      expect(loan.due_date).to be_within(1.second).of(custom_date)
    end
  end

  describe '#book_available validation' do
    let(:user) { User.create!(username: 'testuser', email: 'test@example.com', password: 'password', role: :member) }
    let(:book) { Book.create!(isbn: '1234567890', title: 'Test Book', author: 'Test Author', genre: 'Fiction', total_copies: 1) }

    context 'when book has available copies' do
      it 'allows creating a loan' do
        loan = Loan.new(user: user, book: book)
        expect(loan).to be_valid
      end
    end

    context 'when book has no available copies' do
      before do
        Loan.create!(user: user, book: book, due_date: 7.days.from_now)
      end

      it 'prevents creating a loan' do
        another_user = User.create!(username: 'anotheruser', email: 'another@example.com', password: 'password', role: :member)
        loan = Loan.new(user: another_user, book: book)
        expect(loan).not_to be_valid
        expect(loan.errors[:book]).to include('is not available')
      end
    end
  end
end
