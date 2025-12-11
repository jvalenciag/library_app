require 'rails_helper'

RSpec.describe "Api::V1::Sessions", type: :request do
  describe "POST /api/v1/sessions" do
    let(:user) { create(:user, password: 'password123') }

    context "with valid credentials" do
      it "creates a new session and returns auth token" do
        post api_v1_sessions_path, params: { email: user.email, password: 'password123' }

        expect(response).to have_http_status(:created)
        json_response = JSON.parse(response.body)
        expect(json_response).to have_key('token')
      end
    end

    context "with invalid credentials" do
      it "returns unauthorized status" do
        post api_v1_sessions_path, params: { email: user.email, password: 'wrongpassword' }

        expect(response).to have_http_status(:unauthorized)
        json_response = JSON.parse(response.body)
        expect(json_response['error']).to eq('Invalid email or password')
      end
    end
  end
end
