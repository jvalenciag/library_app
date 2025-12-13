class ApplicationController < ActionController::Base
  include Pundit::Authorization
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  before_action :authenticate_user

  attr_reader :current_user

  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized

  rescue_from ActiveRecord::RecordInvalid, with: :record_invalid

  private

  def authenticate_user
    header  = request.headers["Authorization"]
    token   = header&.split(" ")&.last
    payload = JsonWebToken.decode(token)

    @current_user = User.find_by(id: payload["user_id"]) if payload

    render json: { error: "Unauthorized" }, status: :unauthorized unless @current_user
  end

  def record_invalid(e)
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_content
  end

  def user_not_authorized
    render status: :forbidden, json: { error: "You are not authorized to perform this action." }
  end
end
