class BookPolicy < ApplicationPolicy
  def index?
    true
  end

  def create?
    user.librarian?
  end

  def show?
    true
  end

  def update?
    user.librarian?
  end

  def destroy?
    user.librarian?
  end
end
