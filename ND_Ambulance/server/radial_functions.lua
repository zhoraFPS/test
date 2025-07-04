-- server/radial_functions.lua
-- Zusätzliche Server Events für Radialmenu Funktionen

-- Revive Funktion für EMS
RegisterNetEvent("ND_Ambulance:revivePlayer", function(targetSrc)
    local src = source
    
    -- Prüfe ob Quelle EMS ist
    local player = Bridge.getPlayer(src)
    if not player then return end
    
    -- Für ND Framework
    if Bridge.hasJobs then
        if not Bridge.hasJobs(src, {"ambulance", "lsfd"}) then return end
    end
    
    -- Prüfe Distanz
    local srcPed = GetPlayerPed(src)
    local targetPed = GetPlayerPed(targetSrc)
    local srcCoords = GetEntityCoords(srcPed)
    local targetCoords = GetEntityCoords(targetPed)
    
    if #(srcCoords - targetCoords) > 5.0 then return end
    
    -- Prüfe ob Ziel tot ist
    local targetState = Player(targetSrc).state
    if not targetState.isDead then return end
    
    -- Revive durchführen
    Bridge.revivePlayer(targetSrc)
    
    Bridge.notify(src, {
        title = "Spieler wiederbelebt",
        description = "Du hast den Spieler erfolgreich wiederbelebt.",
        type = "success"
    })
end)

-- Alternative für Frameworks ohne hasJobs Funktion
local function hasAmbulanceJob(src)
    local player = Bridge.getPlayer(src)
    if not player then return false end
    
    -- ESX Check
    if player.job and player.job.name then
        return player.job.name == "ambulance"
    end
    
    -- QB Check  
    if player.PlayerData and player.PlayerData.job then
        return player.PlayerData.job.name == "ambulance"
    end
    
    -- ND Check
    if player.job then
        return player.job == "ambulance" or player.job == "lsfd"
    end
    
    return false
end

-- Backup Revive Command
lib.addCommand("revive", {
    help = "Revive a player (EMS only)",
    params = {
        {
            name = "target",
            type = "playerId",
            help = "Target player's server id",
            optional = true
        }
    }
}, function(src, args, raw)
    -- Prüfe EMS Job
    if not hasAmbulanceJob(src) then
        return Bridge.notify(src, {
            title = "Keine Berechtigung",
            description = "Du bist kein EMS Mitarbeiter",
            type = "error"
        })
    end
    
    local targetSrc = args.target
    if not targetSrc then
        -- Finde nähesten toten Spieler
        local srcPed = GetPlayerPed(src)
        local srcCoords = GetEntityCoords(srcPed)
        
        for _, playerId in ipairs(GetPlayers()) do
            local targetPed = GetPlayerPed(playerId)
            local targetCoords = GetEntityCoords(targetPed)
            local state = Player(playerId).state
            
            if state.isDead and #(srcCoords - targetCoords) < 5.0 then
                targetSrc = playerId
                break
            end
        end
        
        if not targetSrc then
            return Bridge.notify(src, {
                title = "Kein Ziel gefunden",
                description = "Kein toter Spieler in der Nähe",
                type = "error"
            })
        end
    end
    
    -- Revive durchführen
    Bridge.revivePlayer(targetSrc)
    
    Bridge.notify(src, {
        title = "Spieler wiederbelebt",
        type = "success"
    })
end)