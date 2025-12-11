class API::V1::UsersController < ApplicationController
  skip_before_action :authenticate_user, only: [ :create ]

  def create
    user = User.create!(user_params)
    render json: { user: user }, status: :created
  end

  def user_params
    params.require(:user).permit(:username, :email, :password, :role)
  end
end
