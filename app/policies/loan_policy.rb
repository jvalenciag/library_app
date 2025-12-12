class LoanPolicy < ApplicationPolicy
  def index?
    true
  end

  def create?
    user.member?
  end

  def update?
    user.librarian? || record.user_id == user.id
  end

  def show?
    user.librarian? || record.user_id == user.id
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      if user.librarian?
        scope.all
      else
        scope.where(user_id: user.id)
      end
    end
  end
end
