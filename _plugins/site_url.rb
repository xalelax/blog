# Netlify exposes the site's main address as URL during a build. Use it for
# canonical links, RSS and social previews unless _config.yml sets `url`.
Jekyll::Hooks.register :site, :after_init do |site|
  site.config["url"] = ENV["URL"] if site.config["url"].to_s.empty? && ENV["URL"]
end
