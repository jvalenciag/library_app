module ControllerMacros
  def sign_in(user)
    allow(JsonWebToken).to receive(:decode).and_return({ "user_id" => user.id })
  end
end
