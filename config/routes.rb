Rails.application.routes.draw do
  get "homepage/index"
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  root "homepage#index"

  namespace :api, defaults: { format: :json } do
    namespace :v1 do
      resource :sessions, only: [ :create, :destroy ]
      resources :users, only: [ :create ]
      resources :books, only: [ :index, :show, :create, :update, :destroy ]
      resources :loans, only: [ :index, :create, :update ]
      resource :stats, only: [ :show ]
    end
  end

  get "*path", to: "homepage#index", constraints: ->(req) do
    req.format == :html && !req.path.starts_with?("/api") # ensures it only handles HTML requests, not API calls
  end
end
