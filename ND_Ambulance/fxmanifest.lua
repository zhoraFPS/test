fx_version "cerulean"
game "gta5"
lua54 "yes"

dependencies {
    "ox_lib",
    "es_extended" -- ← Nur ESX dependency
}

files {
    "stream/*.ytyp",
    "data/**",
    "ui/**",
    "client/modules/**"
    -- ❌ ENTFERNT: "bridge/framework/**/client.lua"
}

data_file "DLC_ITYP_REQUEST" "stream/*.ytyp"
ui_page "ui/index.html"

shared_scripts {
    "@ox_lib/init.lua",
    "shared/bridge.lua" -- ← Vereinfachte bridge.lua
}

client_scripts {
    "client/main.lua",
    "client/**",
    "client/radial_events.lua"
}

server_scripts {
    "server/*.lua",
    "server/items/*.lua",
    "server/radial_functions.lua"
}