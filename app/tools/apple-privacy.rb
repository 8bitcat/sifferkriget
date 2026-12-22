# App Privacy för Add & Conquer i App Store Connect (inget officiellt API – går via Carls Apple ID-session, samma väg
# som mobilfabriken/app/tools/apple-privacy.rb). Skickar ALDRIG ett lösenord: är sessionen ute skriver skriptet
# SESSION_UTGANGEN och slutar – kör då apple-inloggning.ps1 -Tyst (skillen /apple-inloggning).
#   ruby app/tools/apple-privacy.rb [visa]   visar det som står i App Store Connect nu
#   ruby app/tools/apple-privacy.rb satt     lägger till raderna nedan som saknas (tar aldrig bort något) och publicerar
# Raderna (2026-12-15, servernotiserna): pushkoden och bästa banan sparas på addconquer.8bitcat.io för att skicka
# «Vi saknar dig» och nya världen-notisen = Device ID, App Functionality, inte kopplat till identitet, ingen spårning.
# Statistiken (stats8) och köpen deklarerades tidigare och ligger kvar.
require 'spaceship'

BUNDLE = 'io.eightbitcat.sifferkriget'
DEKLARATION = [
  { 'category' => 'DEVICE_ID', 'purposes' => %w[APP_FUNCTIONALITY], 'data_protections' => %w[DATA_NOT_LINKED_TO_YOU] },
].freeze

IDFIL = File.join(Dir.home, '.secrets', 'apple-id.txt')
abort('SESSION_UTGANGEN – ingen inloggning än: kör mobilfabriken/app/tools/apple-inloggning.ps1') unless File.exist?(IDFIL)
USER = File.read(IDFIL).strip
ENV['FASTLANE_PASSWORD'] = 'anvands-inte-sessionen-kontrolleras-forst'   # login() kräver ett värde; skickas bara om sessionen är giltig
PIXELCITY_BUNDLE = 'io.eightbitcat.pixelcity'   # för att välja rätt team (8bitcat)

def session_ok?
  c = Spaceship::TunesClient.new
  c.user = USER
  c.send(:load_session_from_file) && (c.send(:fetch_olympus_session) rescue false) ? true : false
rescue StandardError
  false
end

def logga_in
  abort('SESSION_UTGANGEN – kör mobilfabriken/app/tools/apple-inloggning.ps1 -Tyst, sedan igen') unless session_ok?
  Spaceship::Tunes.login(USER, ENV['FASTLANE_PASSWORD'])
  Spaceship::Tunes.client.teams.each do |t|
    id = t['providerId'] || t.dig('contentProvider', 'contentProviderId')
    Spaceship::Tunes.client.team_id = id
    Spaceship::ConnectAPI.login(USER, ENV['FASTLANE_PASSWORD'], use_portal: false, use_tunes: true, tunes_team_id: id, skip_select_team: true)
    return id if Spaceship::ConnectAPI::App.find(PIXELCITY_BUNDLE)
  end
  abort('hittar inget team med Pixelcity')
end

def rader(app)
  Spaceship::ConnectAPI::AppDataUsage.all(app_id: app.id, includes: 'category,grouping,purpose,dataProtection', limit: 500)
end

def visa(app)
  usages = rader(app)
  puts "App Privacy (#{usages.size} rader):"
  usages.map { |u| [u.category&.id, u.purpose&.id, u.data_protection&.id].compact.join(' · ') }.sort.each { |r| puts "  #{r}" }
  state = Spaceship::ConnectAPI::AppDataUsagesPublishState.get(app_id: app.id)
  puts "publicerad: #{state.published ? 'ja' : 'nej'}"
end

logga_in
app = Spaceship::ConnectAPI::App.find(BUNDLE) or abort("ingen app #{BUNDLE}")
case ARGV[0] || 'visa'
when 'visa'
  visa(app)
when 'satt'
  finns = rader(app).map { |u| [u.category&.id, u.purpose&.id, u.data_protection&.id] }
  nya = 0
  DEKLARATION.each do |d|
    d['data_protections'].each do |skydd|
      syften = skydd == 'DATA_USED_TO_TRACK_YOU' ? [nil] : d['purposes']
      syften.each do |purpose|
        next if finns.include?([d['category'], purpose, skydd])
        Spaceship::ConnectAPI::AppDataUsage.create(app_id: app.id, app_data_usage_category_id: d['category'],
                                                   app_data_usage_protection_id: skydd, app_data_usage_purpose_id: purpose)
        nya += 1
      end
    end
  end
  puts "nya rader: #{nya}"
  state = Spaceship::ConnectAPI::AppDataUsagesPublishState.get(app_id: app.id)
  state.publish! unless state.published && nya.zero?
  visa(app)
else
  abort("okänt kommando #{ARGV[0]}")
end
