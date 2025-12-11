class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  before_action :authenticate_user

  private

  def authenticate_user
    header  = request.headers["Authorization"]
    token   = header&.split(" ")&.last
    payload = JsonWebToken.decode(token)

    @current_user = User.find_by(id: payload["user_id"]) if payload

    render json: { error: "Unauthorized" }, status: :unauthorized unless @current_user
  end

  rescue_from ActiveRecord::RecordInvalid do |e|
    render json: { errors: e.record.errors.full_messages }, status: :unprocessable_entity
  end
end
