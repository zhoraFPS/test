-- 1. ERSTELLE: bridge/framework/standalone/client.lua
local bridge = {}

function bridge.hasJobs(jobs)
    -- Für Standalone - immer true für ambulance job  
    -- Du kannst hier deine eigene Job-Logic einfügen
    return lib.table.contains(jobs, "ambulance") or lib.table.contains(jobs, "lsfd")
end

function bridge.notify(data)
    lib.notify(data)
end

function bridge.createAiPed(info)
    local peds = lib.load("client.modules.peds")
    peds.createAiPed(info)
end

function bridge.isDead()
    return LocalPlayer.state.dead or false
end

function bridge.getDeathModule()
    lib.load("client.modules.death")
end

return bridge

-- 2. ERSTELLE: bridge/framework/standalone/server.lua  
local bridge = {}

function bridge.getPlayer(src)
    return true -- Standalone - immer valid
end

function bridge.notify(src, data)
    TriggerClientEvent("ox_lib:notify", src, data)
end

function bridge.hasMoney(src, amount)
    -- Standalone - immer genug Geld
    return true
end

function bridge.deductMoney(src, amount)
    -- Standalone - kein Geld abziehen
end

function bridge.revivePlayer(src)
    TriggerClientEvent("ND_Ambulance:revivePlayer", src)
end

function bridge.setDeadMetadata(src)
    Player(src).state:set("isDead", true, true)
end

lib.addCommand("revive", {
    help = "Admin command, revive a player.",
    restricted = "group.admin",
    params = {
        {
            name = "target",
            type = "playerId",
            help = "Target player's server id"
        }
    }
}, function(src, args, raw)
    local target = args.target or src
    bridge.revivePlayer(target)
end)

return bridge