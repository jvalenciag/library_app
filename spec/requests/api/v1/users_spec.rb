require 'rails_helper'

RSpec.describe "API::V1::Users", type: :request do
  describe "POST /api/v1/users" do
    context "with valid parameters" do
      let(:valid_params) do
        {
          user: {
            username: "newuser",
            email: "newuser@example.com",
            password: "password123",
            role: "member"
          }
        }
      end

      it "creates a new user" do
        aggregate_failures "verify response" do
          expect {
            post api_v1_users_path, params: valid_params
          }.to change(User, :count).by(1)
          expect(response).to have_http_status(:created)
        end
      end
    end
  end
end
