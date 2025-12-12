require 'rails_helper'

RSpec.describe "API::V1::Loans", type: :request do
  let(:member_user) { create(:user, :member) }
  let(:librarian_user) { create(:user, :librarian) }
  let(:book) { create(:book, total_copies: 2) }

  describe "GET /api/v1/loans" do
    context "as a member" do
      before { sign_in(member_user) }

      it "returns only the member's loans" do
        my_loan = Loan.create!(user: member_user, book: book, due_date: 7.days.from_now)
        other_user = create(:user, :member)
        other_loan = Loan.create!(user: other_user, book: create(:book), due_date: 7.days.from_now)

        get api_v1_loans_path

        expect(response).to have_http_status(:ok)
        json_response = JSON.parse(response.body)
        expect(json_response['loans'].length).to eq(1)
        expect(json_response['loans'].first['id']).to eq(my_loan.id)
      end
    end

    context "as a librarian" do
      before { sign_in(librarian_user) }

      it "returns all loans" do
        loan1 = Loan.create!(user: member_user, book: book, due_date: 7.days.from_now)
        loan2 = Loan.create!(user: librarian_user, book: create(:book), due_date: 7.days.from_now)

        get api_v1_loans_path

        expect(response).to have_http_status(:ok)
        json_response = JSON.parse(response.body)
        expect(json_response['loans'].length).to eq(2)
      end
    end
  end

  describe "POST /api/v1/loans" do
    before { sign_in(member_user) }

    context "with available book" do
      it "creates a new loan" do
        expect {
          post api_v1_loans_path, params: { book_id: book.id }
        }.to change(Loan, :count).by(1)

        expect(response).to have_http_status(:created)
        json_response = JSON.parse(response.body)
        expect(json_response['loan']['book']['id']).to eq(book.id)
        expect(json_response['loan']['user']['id']).to eq(member_user.id)
        expect(json_response['message']).to eq("Book borrowed successfully")
      end
    end

    context "with unavailable book" do
      before do
        book.update!(total_copies: 1)
        Loan.create!(user: create(:user, :member), book: book, due_date: 7.days.from_now)
      end

      it "returns an error" do
        expect {
          post api_v1_loans_path, params: { book_id: book.id }
        }.not_to change(Loan, :count)

        expect(response).to have_http_status(:unprocessable_entity)
        json_response = JSON.parse(response.body)
        expect(json_response['errors']).to include('Book is not available')
      end
    end
  end

  describe "PUT /api/v1/loans/:id" do
    let!(:loan) { Loan.create!(user: member_user, book: book, due_date: 7.days.from_now) }

    context "as the loan owner" do
      before { sign_in(member_user) }

      it "returns the book" do
        put api_v1_loan_path(loan)

        expect(response).to have_http_status(:ok)
        json_response = JSON.parse(response.body)
        expect(json_response['loan']['returned_at']).not_to be_nil
        expect(json_response['message']).to eq("Book returned successfully")

        loan.reload
        expect(loan.returned_at).not_to be_nil
      end

      context "when book is already returned" do
        before { loan.update!(returned_at: Time.current) }

        it "returns an error" do
          put api_v1_loan_path(loan)

          expect(response).to have_http_status(:unprocessable_entity)
          json_response = JSON.parse(response.body)
          expect(json_response['error']).to eq("Book already returned")
        end
      end
    end

    context "as a librarian" do
      before { sign_in(librarian_user) }

      it "can return any loan" do
        put api_v1_loan_path(loan)

        expect(response).to have_http_status(:ok)
        loan.reload
        expect(loan.returned_at).not_to be_nil
      end
    end
  end
end
