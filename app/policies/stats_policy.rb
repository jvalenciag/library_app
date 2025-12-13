class StatsPolicy < ApplicationPolicy
  def show?
    user.librarian?
  end
end
