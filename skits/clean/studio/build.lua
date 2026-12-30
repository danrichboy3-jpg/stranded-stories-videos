return function()
local P=game.StarterPlayer.StarterPlayerScripts local K=game.ServerStorage.SkitKit local s3=P.Skit3_Elixir.Source local s4=K.Skit4Set.Source
local a=s3:find("------------------------------------------------ camera",1,true) local cam=s3:sub(a) cam=cam:sub(1,cam:find("local function shake",1,true)-1)
local function cutf(src,f,t) local i=src:find(f,1,true) local j=src:find(t,i,true) return src:sub(i,j-1) end
local hq=K.HQLook.Source hq=hq:gsub("D%.Head","SUB.Head"):gsub("FarIntensity=%.55","FarIntensity=HFA"):gsub("InFocusRadius=3%.5","InFocusRadius=HFO")
local talk=cutf(K.Skit17Shots.Source,"for _,l in LN do","local function arm")
local o=P:FindFirstChild("Skit20_Clean") or Instance.new("LocalScript") o.Name="Skit20_Clean"
o.Source=s3:sub(1,a-1)..cam.."local XR=function(d) return A(rad(d),0,0) end\nlocal SUB,HFA,HFO=D,.5,4\n"..hq.."\n"..cutf(s4,"local function shake","local BX=600")..cutf(s4,"local function rgb","do -- city")..cutf(s4,"local function npc","local N={}")..K.Skit20Part.Source.."\n"..K.Skit20Time.Source.."\n"..talk..K.Skit20Shots.Source..s3:sub((s3:find("------------------------------------------------ run",1,true)))
o.Parent=P for _,q in P:GetChildren() do if q:IsA("LocalScript") then q.Enabled=q==o end end return #o.Source end
