class API::V1::SessionsController < ApplicationController
  skip_before_action :authenticate_user, only: [ :create ]

  def create
    user = User.find_by(email: params[:email])

    if user&.authenticate(params[:password])
      token = JsonWebToken.encode(user_id: user.id)
      render json: { token: token, user: user }, status: :created
    else
      render json: { error: "Invalid email or password" }, status: :unauthorized
    end
  end

  def destroy
    # Implement logout logic if needed, e.g., invalidate token or clear session
    head :no_content
  end
end
