import React, { useMemo, useState } from "react";
import {
  Activity, ArrowDownUp, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck,
  Bell, CalendarDays, CarFront, Check, CheckCircle2, ChevronDown, ChevronRight,
  CircleHelp, Clock3, Compass, CreditCard, Download, Eye, Filter, Headphones,
  Home, Languages, LayoutDashboard, LifeBuoy, ListFilter, MapPin, Menu,
  MessageCircle, MoreHorizontal, Navigation, Phone, Plus, Route, Search,
  Settings, ShieldCheck, Star, TrendingUp, UserRound, Users, Wallet, X,
  Zap, ClipboardList, MapPinned, CircleDollarSign, LogOut, Bike, CalendarClock, Lock
} from "lucide-react";
import { translate } from "./i18n/translations";

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

const initialBookings = [
  { id:"TR-2048", passenger:"Ananya Das", phone:"+91 98••• 4210", from:"Purbasthali Railway Station", to:"Pakhiralay", fare:100, driver:"Suman Ghosh", status:"Accepted", time:"10:42 AM", type:"Local ride" },
  { id:"TR-2047", passenger:"Rahul Sen", phone:"+91 90••• 1182", from:"Pakhiralay", to:"Chupi Bird Sanctuary", fare:140, driver:"Bappa Mondal", status:"In progress", time:"10:31 AM", type:"Tourist ride" },
  { id:"TR-2046", passenger:"Mita Roy", phone:"+91 83••• 6209", from:"Purbasthali Market", to:"Railway Station", fare:80, driver:"Not assigned", status:"Pending", time:"10:25 AM", type:"Station drop" },
  { id:"TR-2045", passenger:"Arindam Paul", phone:"+91 70••• 3314", from:"Purbasthali", to:"Kasthashali", fare:160, driver:"Tapan Das", status:"Completed", time:"09:58 AM", type:"Local ride" },
];

const drivers = [
  {name:"Suman Ghosh", id:"DRV-0018", vehicle:"WB  M  7421", area:"Station · Pakhiralay", rating:"4.9", trips:128, status:"Online", initials:"SG"},
  {name:"Bappa Mondal", id:"DRV-0021", vehicle:"WB  M  3156", area:"Chupi · Purbasthali", rating:"4.8", trips:94, status:"On trip", initials:"BM"},
  {name:"Tapan Das", id:"DRV-0012", vehicle:"WB  M  8902", area:"Purbasthali Market", rating:"4.7", trips:213, status:"Online", initials:"TD"},
  {name:"Pradip Saha", id:"DRV-0027", vehicle:"WB  M  2284", area:"Kasthashali", rating:"4.6", trips:67, status:"Offline", initials:"PS"},
];

const rawDestinations = [
  {id:"pakhiralay", nameEn:"Pakhiralay", nameBn:"পাখিরালয় (চুপি)", subEn:"Birdwatching & riverside", subBn:"পাখি দর্শন ও শান্ত নদী তীর", tagEn:"Popular", tagBn:"জনপ্রিয়", emoji:"🌿", fare:100, timeEn:"12 min", timeBn:"১২ মিনিট"},
  {id:"chupi", nameEn:"Chupi Bird Sanctuary", nameBn:"চুপি পাখিরালয়", subEn:"Oxbow lake & birding", subBn:"ভাগীরথীর অশ্বক্ষুরাকৃতি হ্রদ", tagEn:"Nature", tagBn:"প্রকৃতি", emoji:"🦜", fare:140, timeEn:"18 min", timeBn:"১৮ মিনিট"},
  {id:"station", nameEn:"Purbasthali Railway Station", nameBn:"পূর্বস্থলী রেলওয়ে স্টেশন", subEn:"Train connections", subBn:"কাটোয়া-হাওড়া ট্রেন সংযোগ", tagEn:"Transit", tagBn:"ট্রানজিট", emoji:"🚉", fare:80, timeEn:"8 min", timeBn:"৮ মিনিট"},
  {id:"kasthashali", nameEn:"Kasthashali", nameBn:"কাষ্ঠশালী ফেরি ঘাট", subEn:"Village & riverside", subBn:"ভাগীরথী ঘাট ও গ্রামীণ বাজার", tagEn:"Local", tagBn:"গ্রামীণ", emoji:"🌾", fare:160, timeEn:"20 min", timeBn:"২০ মিনিট"},
];

function IconButton({children, onClick, title}) {
  return <button className="icon-btn" onClick={onClick} title={title}>{children}</button>;
}
function Pill({children, tone="neutral"}) { return <span className={`pill ${tone}`}>{children}</span>; }
function Button({children, onClick, variant="primary", size="", disabled=false}) {
  return <button disabled={disabled} className={`btn ${variant} ${size}`} onClick={onClick}>{children}</button>;
}
function Field({label, icon:Icon, value, onChange, placeholder, right, type="text"}) {
  return <label className="field-wrap">
    {label && <span className="field-label">{label}</span>}
    <div className="field">
      {Icon && <Icon size={18}/>}
      <input type={type} value={value} onChange={e=>onChange?.(e.target.value)} placeholder={placeholder}/>
      {right}
    </div>
  </label>;
}
function Stat({label,value,change,icon:Icon,accent="green"}) {
  return <div className="stat-card">
    <div className={`stat-icon ${accent}`}><Icon size={20}/></div>
    <div className="stat-copy">
      <span>{label}</span>
      <strong>{value}</strong>
      {change && <small><TrendingUp size={13}/> {change}</small>}
    </div>
  </div>;
}
function SectionTitle({eyebrow,title,sub,action}) {
  return <div className="section-title">
    <div>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
    {action}
  </div>;
}
function Avatar({initials, online=false, size="md"}) { return <div className={`avatar ${size}`}>{initials}<i className={online?"online":""}/></div>; }
function Status({status, lang}) {
  const tone = status==="Completed"||status==="সম্পন্ন"?"green"
    : status==="Accepted"||status==="গৃহীত"||status==="Online"||status==="অনলাইন"?"green"
    : status==="In progress"||status==="চলমান"||status==="On trip"||status==="ট্রিপে আছেন"?"blue"
    : status==="Pending"||status==="অপেক্ষমাণ"?"amber":"gray";

  let label = status;
  if (lang === "বাংলা") {
    if (status === "Completed") label = "সম্পন্ন";
    else if (status === "Accepted") label = "গৃহীত";
    else if (status === "In progress") label = "চলমান";
    else if (status === "Pending") label = "অপেক্ষমাণ";
    else if (status === "Online") label = "অনলাইন";
    else if (status === "Offline") label = "অফলাইন";
    else if (status === "On trip") label = "ট্রিপে আছেন";
  }
  return <Pill tone={tone}><span className="status-dot"/>{label}</Pill>;
}

function Topbar({user, onOpenAuth, language, setLanguage, notify, t}) {
  return <header className="topbar">
    <div className="brand">
      <div className="brand-mark"><Route size={24}/></div>
      <div>
        <b>{t('brandName')}</b>
        <small>{t('brandTagline')}</small>
      </div>
    </div>
    <div className="topbar-right">
      <button className="language" onClick={()=>setLanguage(language==="EN"?"বাংলা":"EN")} aria-label="Toggle language">
        <Languages size={17}/>{language}<ChevronDown size={14}/>
      </button>
      <IconButton title="Notifications" onClick={notify}><Bell size={19}/></IconButton>
      {user ? (
        <div className="top-user">
          <Avatar initials={user.role==="driver"?"SG":user.role==="admin"?"AD":"AN"}/>
          <div>
            <b>{user.name}</b>
            <small>{user.role==="driver"?t('driverPartner'):user.role==="admin"?t('platformAdmin'):t('passengerAccount')}</small>
          </div>
        </div>
      ) : (
        <button className="auth-btn" onClick={onOpenAuth}>
          <UserRound size={16}/> {language==="বাংলা" ? "লগইন" : "Sign In"}
        </button>
      )}
    </div>
  </header>;
}

function Sidebar({portal,active,setActive,mobileOpen,setMobileOpen,t}) {
  const navItems = {
    passenger: [
      { id:"Home", label:t('navHome'), icon:Home },
      { id:"My bookings", label:t('navMyBookings'), icon:CalendarDays },
      { id:"Explore", label:t('navExplore'), icon:Compass },
      { id:"Profile", label:t('navProfile'), icon:UserRound }
    ],
    driver: [
      { id:"Dashboard", label:t('driverDashboard'), icon:LayoutDashboard },
      { id:"Trips", label:t('tripsAndBookingsTitle'), icon:ClipboardList },
      { id:"Earnings", label:t('earningsTitle'), icon:Wallet },
      { id:"Profile", label:t('navProfile'), icon:UserRound }
    ],
    admin: [
      { id:"Overview", label:t('driverDashboard'), icon:LayoutDashboard },
      { id:"Live dispatch", label:t('liveDispatchTitle'), icon:MapPinned, live:true },
      { id:"Bookings", label:t('myBookingsTitle'), icon:ClipboardList },
      { id:"Drivers", label:t('driverManagementTitle'), icon:Users },
      { id:"Passengers", label:t('passengersTitle'), icon:UserRound },
      { id:"Fare settings", label:t('fareSettingsTitle'), icon:CircleDollarSign },
      { id:"Partners", label:t('businessPartnersTitle'), icon:ShieldCheck },
      { id:"Reports", label:t('reportsTitle'), icon:Activity },
      { id:"Settings", label:t('platformSettingsTitle'), icon:Settings }
    ]
  };

  const items = navItems[portal];
  const sideLabel = portal==="admin"?t('sideOperations'):portal==="driver"?t('sideDriverSpace'):t('sideYourAccount');

  return <aside className={`sidebar ${mobileOpen?"show":""}`}>
    <div className="side-label">{sideLabel}</div>
    {items.map(item=>(
      <button
        key={item.id}
        className={`side-link ${active===item.id?"active":""}`}
        onClick={()=>{setActive(item.id);setMobileOpen(false);}}
      >
        <item.icon size={19}/>
        <span>{item.label}</span>
        {item.live && <i className="side-live"/>}
      </button>
    ))}
    <div className="sidebar-bottom">
      <div className="help-card">
        <div className="help-icon"><Headphones size={18}/></div>
        <b>{t('needAHand')}</b>
        <p>{t('localSupportDesc')}</p>
        <button onClick={()=>alert("Support: +91 80000 12345")}>
          {t('contactSupport')} <ArrowUpRight size={13}/>
        </button>
      </div>
      <button className="side-link muted" onClick={()=>setActive("Help & support")}>
        <CircleHelp size={19}/>{t('helpAndSupport')}
      </button>
    </div>
  </aside>;
}

function MobileBottomNav({portal, active, setActive, t}) {
  if (portal !== "passenger") return null;
  const items = [
    { id: "Home", label: t('navHome'), icon: Home },
    { id: "My bookings", label: t('navMyBookings'), icon: CalendarDays },
    { id: "Explore", label: t('navExplore'), icon: Compass },
    { id: "Profile", label: t('navProfile'), icon: UserRound }
  ];
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {items.map(item => (
        <button
          key={item.id}
          className={`bottom-nav-item ${active === item.id ? "active" : ""}`}
          onClick={() => setActive(item.id)}
        >
          <item.icon size={21}/>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

function AppShell({portal, active, setActive, children, user, onOpenAuth, language, setLanguage, notify, t}) {
  const [mobileOpen,setMobileOpen]=useState(false);
  return <div className="app-shell">
    <Topbar user={user} onOpenAuth={onOpenAuth} language={language} setLanguage={setLanguage} notify={notify} t={t}/>
    <div className="workspace">
      <Sidebar portal={portal} active={active} setActive={setActive} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} t={t}/>
      <main className="main">
        <button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu size={18}/> Menu</button>
        {children}
      </main>
    </div>
    <MobileBottomNav portal={portal} active={active} setActive={setActive} t={t}/>
  </div>;
}

function PassengerHome({onBook,bookings,setActive,t,language}) {
  const defaultLocation = language==="বাংলা" ? "আমার বর্তমান অবস্থান" : "My current location";
  const [from,setFrom]=useState(defaultLocation);
  const [to,setTo]=useState("");
  const [when,setWhen]=useState("now");

  const localizedDestinations = useMemo(()=>{
    return rawDestinations.map(d=>({
      name: language==="বাংলা"?d.nameBn:d.nameEn,
      sub: language==="বাংলা"?d.subBn:d.subEn,
      tag: language==="বাংলা"?d.tagBn:d.tagEn,
      emoji: d.emoji,
      fare: d.fare,
      time: language==="বাংলা"?d.timeBn:d.timeEn
    }));
  },[language]);

  return <div className="page passenger-page">
    <div className="welcome-row">
      <div>
        <div className="eyebrow">{t('dateEyebrow')}</div>
        <h1>{t('whereWouldYouGo')}</h1>
        <p>{t('heroSubtitle')}</p>
      </div>
      <div className="welcome-chip">
        <span>📍</span>
        <div>
          <b>Purbasthali</b>
          <small>{t('locationChipRegion')}</small>
        </div>
      </div>
    </div>

    <div className="passenger-hero">
      <div className="booking-card">
        <div className="booking-card-head">
          <div>
            <span className="eyebrow">{t('bookYourLocalRide')}</span>
            <h2>{t('yourJourneyStartsHere')}</h2>
          </div>
          <div className="mini-route"><Route size={22}/></div>
        </div>
        <div className="location-fields">
          <Field label={t('pickupLocationLabel')} icon={MapPin} value={from} onChange={setFrom} placeholder={t('pickupPlaceholder')}/>
          <div className="swap-line">
            <span/>
            <button onClick={()=>{const temp=from;setFrom(to||defaultLocation);setTo(temp);}} aria-label="Swap locations">
              <ArrowDownUp size={15}/>
            </button>
          </div>
          <Field label={t('destinationLabel')} icon={Navigation} value={to} onChange={setTo} placeholder={t('destinationPlaceholder')}/>
        </div>
        <div className="booking-options">
          <button className={when==="now"?"option active":"option"} onClick={()=>setWhen("now")}>
            <Zap size={16}/> {t('rideNow')}
          </button>
          <button className={when==="later"?"option active":"option"} onClick={()=>setWhen("later")}>
            <CalendarClock size={16}/> {t('scheduleLater')}
          </button>
        </div>
        <Button onClick={()=>{
          const target = to.trim() || localizedDestinations[0].name;
          if(!to.trim()) setTo(target);
          onBook({from, to:target, when});
        }}>
          <Search size={18}/> {t('findAvailableTotos')} <ArrowRight size={16}/>
        </Button>
        <div className="secure-note">
          <ShieldCheck size={15}/> {t('verifiedLocalDriversNote')}
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-visual-top">
          <Pill tone="light"><span className="status-dot"/> {t('localMobility')}</Pill>
          <span className="hero-weather">☀️  28°C</span>
        </div>
        <div className="route-art">
          <div className="map-grid"/>
          <div className="map-river"/>
          <div className="map-road road-one"/><div className="map-road road-two"/>
          <div className="map-pin pin-a"><MapPin size={18}/></div>
          <div className="map-pin pin-b"><MapPin size={18}/></div>
          <div className="map-toto">🛺</div>
          <div className="map-label label-a">Purbasthali Station</div>
          <div className="map-label label-b">Pakhiralay</div>
          <div className="map-caption">
            <b>{t('discoverMoreNearby')}</b>
            <span>{t('riversideRoutes')}</span>
          </div>
        </div>
      </div>
    </div>

    <div className="destination-heading">
      <SectionTitle
        eyebrow={t('exploreNearby')}
        title={t('popularDestinations')}
        sub={t('popularDestinationsSub')}
        action={<button className="text-action" onClick={()=>setActive("Explore")}>{t('viewAll')} <ArrowRight size={15}/></button>}
      />
    </div>

    <div className="destination-grid">
      {localizedDestinations.slice(0,3).map((d,i)=>(
        <button className="destination-card" key={d.name} onClick={()=>{setTo(d.name);onBook({from,to:d.name,when});}}>
          <div className={`destination-art art-${i}`}>
            <span>{d.emoji}</span>
            <Pill tone="light">{d.tag}</Pill>
          </div>
          <div className="destination-info">
            <b>{d.name}</b>
            <span>{d.sub}</span>
            <small>{t('fromFare')} {money(d.fare)} · {d.time}</small>
          </div>
          <ChevronRight size={18}/>
        </button>
      ))}
    </div>

    <div className="lower-grid">
      <div className="panel recent-panel">
        <SectionTitle
          title={t('recentBookings')}
          action={<button className="text-action" onClick={()=>setActive("My bookings")}>{t('seeAll')} <ArrowRight size={14}/></button>}
        />
        {bookings.slice(0,2).map(b=>(
          <div className="recent-row" key={b.id}>
            <div className="recent-icon"><CarFront size={19}/></div>
            <div className="recent-main">
              <b>{b.to}</b>
              <span>{b.id} · {b.time}</span>
            </div>
            <div className="recent-price">
              {money(b.fare)}
              <small>{b.status}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="trust-panel">
        <div className="trust-icon"><ShieldCheck size={22}/></div>
        <h3>{t('localKnowledgeTitle')}</h3>
        <p>{t('localKnowledgeDesc')}</p>
        <div className="trust-foot">
          <span><BadgeCheck size={15}/> {t('verifiedPartnersBadge')}</span>
          <span><Star size={15}/> {t('communityRatedBadge')}</span>
        </div>
      </div>
    </div>
  </div>;
}

function PassengerBookings({bookings,t,language}) {
  const [filter,setFilter]=useState("All");
  const filtered = bookings.filter(b=>{
    if(filter==="All") return true;
    return b.status.toLowerCase() === filter.toLowerCase();
  });

  const filterTabs = [
    {id:"All", label:t('filterAll')},
    {id:"Pending", label:t('filterPending')},
    {id:"Accepted", label:t('filterAccepted')},
    {id:"In progress", label:t('filterInProgress')},
    {id:"Completed", label:t('filterCompleted')}
  ];

  return <div className="page">
    <SectionTitle
      eyebrow={t('yourJourneysEyebrow')}
      title={t('myBookingsTitle')}
      sub={t('myBookingsSub')}
      action={<Button onClick={()=>alert("Start a new ride from Home.")}><Plus size={16}/> {t('newRideBtn')}</Button>}
    />
    <div className="filter-tabs">
      {filterTabs.map(x=>(
        <button key={x.id} className={filter===x.id?"active":""} onClick={()=>setFilter(x.id)}>
          {x.label}
        </button>
      ))}
    </div>
    <div className="panel table-panel">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t('thBooking')}</th>
              <th>{t('thJourney')}</th>
              <th>{t('thDriver')}</th>
              <th>{t('thFare')}</th>
              <th>{t('thStatus')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(b=>(
              <tr key={b.id}>
                <td><b>{b.id}</b><small>{b.time}</small></td>
                <td>
                  <div className="journey-cell">
                    <span>{b.from}</span>
                    <span>{b.to}</span>
                  </div>
                </td>
                <td>{b.driver}</td>
                <td><b>{money(b.fare)}</b></td>
                <td><Status status={b.status} lang={language}/></td>
                <td>
                  <button className="more-btn" onClick={()=>alert(`Booking ${b.id}\n${b.from} → ${b.to}`)}>
                    <MoreHorizontal size={18}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length===0 && <div className="empty-state">{t('noBookingsCategory')}</div>}
    </div>
  </div>;
}

function ExplorePage({onBook,t,language}) {
  const [q,setQ]=useState("");
  const list = rawDestinations
    .map(d=>({
      name: language==="বাংলা"?d.nameBn:d.nameEn,
      sub: language==="বাংলা"?d.subBn:d.subEn,
      tag: language==="বাংলা"?d.tagBn:d.tagEn,
      emoji: d.emoji,
      fare: d.fare,
      time: language==="বাংলা"?d.timeBn:d.timeEn
    }))
    .filter(d=>d.name.toLowerCase().includes(q.toLowerCase()));

  return <div className="page">
    <SectionTitle eyebrow={t('seeWhatsAround')} title={t('explorePurbasthali')} sub={t('exploreSub')}/>
    <div className="explore-banner">
      <div>
        <Pill tone="light">{t('localGuideBadge')}</Pill>
        <h2>{t('slowDownSeeMore')}</h2>
        <p>{t('exploreBannerDesc')}</p>
      </div>
      <div className="explore-emoji">🌿</div>
    </div>
    <div className="search-row">
      <Field icon={Search} value={q} onChange={setQ} placeholder={t('searchDestinationsPlaceholder')}/>
    </div>
    <div className="explore-grid">
      {list.map((d,i)=>(
        <div className="explore-card" key={d.name}>
          <div className={`explore-art art-${i%3}`}>
            <span>{d.emoji}</span>
            <Pill tone="light">{d.tag}</Pill>
          </div>
          <div className="explore-body">
            <h3>{d.name}</h3>
            <p>{d.sub}</p>
            <div className="explore-meta">
              <span><Clock3 size={15}/>{d.time}</span>
              <b>{t('fromFare')} {money(d.fare)}</b>
            </div>
            <Button variant="outline" onClick={()=>onBook({from:language==="বাংলা"?"আমার বর্তমান অবস্থান":"My current location",to:d.name,when:"now"})}>
              {t('bookAToto')} <ArrowRight size={15}/>
            </Button>
          </div>
        </div>
      ))}
    </div>
  </div>;
}

function ProfilePage({portal, user, onLogout, t}) {
  const rows = [
    [t('personalInfoTitle'), t('personalInfoSub'), UserRound],
    [t('langAccessibilityTitle'), t('langAccessibilitySub'), Languages],
    [t('paymentPreferencesTitle'), t('paymentPreferencesSub'), CreditCard],
    [t('privacySecurityTitle'), t('privacySecuritySub'), ShieldCheck],
    [t('helpAndSupport'), t('localSupportDesc'), LifeBuoy]
  ];

  return <div className="page">
    <SectionTitle eyebrow={t('accountSettingsEyebrow')} title={t('yourProfileTitle')} sub={t('manageDetailsSub')}/>
    <div className="profile-layout">
      <div className="panel profile-card">
        <Avatar initials={user?.role==="driver"?"SG":user?.role==="admin"?"AD":"AN"} size="xl"/>
        <h3>{user?.name || "Ananya Das"}</h3>
        <p>{user?.role==="driver"?t('driverPartner'):user?.role==="admin"?t('platformAdmin'):t('passengerAccount')}</p>
        <Pill tone="green"><BadgeCheck size={13}/> {t('verifiedProfileBadge')}</Pill>
        <Button variant="outline" onClick={()=>alert("Profile editing ready.")}>{t('editProfileBtn')}</Button>
        <Button variant="danger" style={{background:"#b91c1c", borderColor:"#991b1b", marginTop:"6px"}} onClick={onLogout}>
          <LogOut size={16}/> {user?.role==="driver" ? "Switch to Passenger / Sign Out" : "Sign Out"}
        </Button>
      </div>
      <div className="panel settings-list">
        {rows.map(([tTitle,sSub,Icon])=>(
          <button className="setting-row" key={tTitle} onClick={()=>alert(tTitle)}>
            <div className="setting-icon"><Icon size={19}/></div>
            <div>
              <b>{tTitle}</b>
              <span>{sSub}</span>
            </div>
            <ChevronRight size={18}/>
          </button>
        ))}
      </div>
    </div>
  </div>;
}

function PassengerPortal({active,setActive,bookings,onBook,user,onLogout,t,language}) {
  if(active==="My bookings")return <PassengerBookings bookings={bookings} t={t} language={language}/>;
  if(active==="Explore")return <ExplorePage onBook={onBook} t={t} language={language}/>;
  if(active==="Profile")return <ProfilePage portal="passenger" user={user} onLogout={onLogout} t={t}/>;
  return <PassengerHome onBook={onBook} bookings={bookings} setActive={setActive} t={t} language={language}/>;
}

function DriverDashboard({bookings,t,language}) {
  const [online,setOnline]=useState(true);
  const [requests,setRequests]=useState([
    {id:"TR-2051",from:"Purbasthali Railway Station",to:"Pakhiralay",fare:100,ago:"Just now",passenger:"Ananya D."}
  ]);
  const [accepted,setAccepted]=useState([]);

  const accept=(r)=>{setAccepted(a=>[r,...a]);setRequests(rs=>rs.filter(x=>x.id!==r.id));};

  return <div className="page driver-page">
    <div className="driver-welcome">
      <div>
        <div className="eyebrow">{t('driverPartnerEyebrow')}</div>
        <h1>{t('goodMorningDriver')} <span>👋</span></h1>
        <p>{t('driverReadyPrompt')}</p>
      </div>
      <Pill tone="green"><BadgeCheck size={13}/> {t('verifiedPartnersBadge')}</Pill>
    </div>

    <div className="online-card">
      <div>
        <span className="eyebrow">{t('yourAvailability')}</span>
        <h2>{online?t('youAreOnline'):t('youAreOffline')}</h2>
        <p>{online?t('canReceiveRequests'):t('goOnlinePrompt')}</p>
      </div>
      <button className={`toggle ${online?"on":""}`} onClick={()=>setOnline(!online)} aria-label="Toggle availability"><i/></button>
    </div>

    <div className="stats-grid">
      <Stat label={t('todaysTrips')} value="08" change={`+2 ${t('fromYesterday')}`} icon={CarFront}/>
      <Stat label={t('todaysEarnings')} value="₹640" change={`+12.5% ${t('thisWeek')}`} icon={Wallet} accent="amber"/>
      <Stat label={t('yourRating')} value="4.9" change={t('from128Reviews')} icon={Star} accent="purple"/>
    </div>

    <div className="driver-columns">
      <div className="panel requests-panel">
        <SectionTitle title={t('newRideRequests')} sub={t('acceptRequestSub')} action={<Pill tone="blue">{requests.length} {t('newPill')}</Pill>}/>
        {online ? (
          requests.map(r=>(
            <div className="request-card" key={r.id}>
              <div className="request-top">
                <Pill tone="blue">{t('newRequestBadge')}</Pill>
                <span>{r.ago}</span>
              </div>
              <div className="request-route">
                <div className="route-point">
                  <i className="pickup-dot"/>
                  <div>
                    <small>{t('pickupSmall')}</small>
                    <b>{r.from}</b>
                  </div>
                </div>
                <div className="route-point">
                  <i className="drop-dot"/>
                  <div>
                    <small>{t('dropoffSmall')}</small>
                    <b>{r.to}</b>
                  </div>
                </div>
              </div>
              <div className="request-bottom">
                <div>
                  <span>{t('estimatedFare')}</span>
                  <strong>{money(r.fare)}</strong>
                </div>
                <div className="request-actions">
                  <Button variant="outline" onClick={()=>setRequests(rs=>rs.filter(x=>x.id!==r.id))}>{t('declineBtn')}</Button>
                  <Button onClick={()=>accept(r)}><Check size={16}/> {t('acceptBtn')}</Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <CarFront size={30}/>
            <b>{t('driverOfflineTitle')}</b>
            <span>{t('driverOfflineDesc')}</span>
          </div>
        )}
        {accepted.map(r=>(
          <div className="accepted-card" key={r.id}>
            <CheckCircle2 size={18}/>
            <div>
              <b>{r.id} {t('acceptedPill')}</b>
              <span>{r.from} → {r.to}</span>
            </div>
            <Pill tone="green">{t('acceptedPill')}</Pill>
          </div>
        ))}
      </div>

      <div className="panel driver-side-panel">
        <SectionTitle title={t('yourPerformance')}/>
        <div className="performance">
          <div className="performance-number">
            <strong>92%</strong>
            <span>{t('acceptanceRate')}</span>
          </div>
          <div className="progress"><i style={{width:"92%"}}/></div>
          <div className="performance-row">
            <span>{t('completedTrips')}</span><b>126</b>
          </div>
          <div className="performance-row">
            <span>{t('cancelledTrips')}</span><b>4</b>
          </div>
          <div className="performance-row">
            <span>{t('customerRating')}</span><b>4.9 / 5.0</b>
          </div>
        </div>
        <div className="tip-card">
          <Zap size={18}/>
          <div>
            <b>{t('driverTipTitle')}</b>
            <p>{t('driverTipDesc')}</p>
          </div>
        </div>
      </div>
    </div>

    <div className="panel recent-trips">
      <SectionTitle title={t('recentTripsTitle')} action={<span className="text-muted">{t('todayLabel')}</span>}/>
      {bookings.slice(0,3).map(b=>(
        <div className="recent-row" key={b.id}>
          <div className="recent-icon"><Route size={18}/></div>
          <div className="recent-main">
            <b>{b.from} → {b.to}</b>
            <span>{b.id} · {b.time}</span>
          </div>
          <div className="recent-price">
            {money(b.fare)}
            <small>{b.status}</small>
          </div>
        </div>
      ))}
    </div>
  </div>;
}

function DriverTrips({bookings,t,language}) {
  const [tab,setTab]=useState("All trips");
  const tabs = [
    {id:"All trips", label:t('filterAllTrips')},
    {id:"In progress", label:t('filterInProgress')},
    {id:"Completed", label:t('filterCompleted')}
  ];

  return <div className="page">
    <SectionTitle eyebrow={t('sideDriverSpace')} title={t('tripsAndBookingsTitle')} sub={t('tripsAndBookingsSub')}/>
    <div className="filter-tabs">
      {tabs.map(item=>(
        <button className={tab===item.id?"active":""} onClick={()=>setTab(item.id)} key={item.id}>
          {item.label}
        </button>
      ))}
    </div>
    <div className="panel table-panel">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t('thBooking')}</th>
              <th>{t('thPassengerRoute')}</th>
              <th>{t('thFare')}</th>
              <th>{t('thStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {bookings
              .filter(b=>tab==="All trips" || b.status===tab)
              .map(b=>(
                <tr key={b.id}>
                  <td><b>{b.id}</b><small>{b.time}</small></td>
                  <td><b>{b.passenger}</b><small>{b.from} → {b.to}</small></td>
                  <td><b>{money(b.fare)}</b></td>
                  <td><Status status={b.status} lang={language}/></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>;
}

function EarningsPage({t}) {
  const dayLabels = t('daysShort') || ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return <div className="page">
    <SectionTitle
      eyebrow={t('sideDriverSpace')}
      title={t('earningsTitle')}
      sub={t('earningsSub')}
      action={<Button variant="outline"><Download size={15}/> {t('exportBtn')}</Button>}
    />
    <div className="stats-grid">
      <Stat label={t('thisWeekStat')} value="₹4,280" change="+8.4% vs last week" icon={Wallet}/>
      <Stat label={t('thisMonthStat')} value="₹16,840" change="24 completed trips" icon={TrendingUp} accent="amber"/>
      <Stat label={t('availableBalanceStat')} value="₹2,140" icon={CircleDollarSign} accent="purple"/>
    </div>
    <div className="panel chart-panel">
      <SectionTitle title={t('weeklyEarningsChartTitle')} sub={t('illustrativeEarningsSub')}/>
      <div className="bar-chart">
        {[38,55,45,78,62,92,68].map((v,i)=>(
          <div className="bar-column" key={i}>
            <div className="bar" style={{height:v+"%"}}/>
            <small>{dayLabels[i]}</small>
          </div>
        ))}
      </div>
    </div>
    <div className="panel payout-row">
      <div className="payout-icon"><CreditCard size={20}/></div>
      <div>
        <b>{t('nextSettlementTitle')}</b>
        <span>{t('bankAccountEnding')}</span>
      </div>
      <strong>₹2,140</strong>
      <Pill tone="amber">{t('processingPill')}</Pill>
    </div>
  </div>;
}

function DriverPortal({active,bookings,user,onLogout,t,language}) {
  if(active==="Trips")return <DriverTrips bookings={bookings} t={t} language={language}/>;
  if(active==="Earnings")return <EarningsPage t={t}/>;
  if(active==="Profile")return <ProfilePage portal="driver" user={user} onLogout={onLogout} t={t}/>;
  return <DriverDashboard bookings={bookings} t={t} language={language}/>;
}

function AdminOverview({bookings,t,language}) {
  return <div className="page admin-page">
    <SectionTitle
      eyebrow={t('dateEyebrow')}
      title={t('goodMorningAdmin')}
      sub={t('adminSubhead')}
      action={<Button variant="outline"><Download size={15}/> {t('downloadReportBtn')}</Button>}
    />
    <div className="stats-grid admin-stats">
      <Stat label={t('totalBookingsToday')} value="48" change="+12.8% vs yesterday" icon={ClipboardList}/>
      <Stat label={t('activeDrivers')} value="32" change={`24 ${t('onlineRightNow')}`} icon={Users} accent="amber"/>
      <Stat label={t('grossBookingValue')} value="₹6,840" change="+9.2% this week" icon={CircleDollarSign} accent="purple"/>
      <Stat label={t('platformEarnings')} value="₹821" change={`12% ${t('averageCommission')}`} icon={TrendingUp}/>
    </div>
    <div className="admin-grid">
      <div className="panel dispatch-overview">
        <SectionTitle
          title={t('dispatchOverviewTitle')}
          sub={t('dispatchOverviewSub')}
          action={<Pill tone="green"><span className="status-dot"/> {t('liveDemoBadge')}</Pill>}
        />
        <div className="dispatch-map">
          <div className="map-grid"/>
          <div className="map-river"/>
          <div className="map-road road-one"/><div className="map-road road-two"/>
          <div className="map-map-label">{t('serviceAreaBadge')}</div>
          <span className="map-marker m1">🛺</span>
          <span className="map-marker m2">🛺</span>
          <span className="map-marker m3">🛺</span>
          <span className="map-marker m4">📍</span>
          <div className="map-legend">
            <span><i className="legend-green"/> {t('legendAvailable')}</span>
            <span><i className="legend-blue"/> {t('legendOnTrip')}</span>
            <span><i className="legend-amber"/> {t('legendPickup')}</span>
          </div>
        </div>
      </div>

      <div className="panel quick-stats">
        <SectionTitle title={t('networkHealthTitle')}/>
        <div className="health-item">
          <div><span>{t('driverAvailabilityRate')}</span><b>75%</b></div>
          <div className="progress"><i style={{width:"75%"}}/></div>
        </div>
        <div className="health-item">
          <div><span>{t('bookingCompletionRate')}</span><b>94%</b></div>
          <div className="progress"><i style={{width:"94%"}}/></div>
        </div>
        <div className="health-item">
          <div><span>{t('acceptanceRate')}</span><b>88%</b></div>
          <div className="progress"><i style={{width:"88%"}}/></div>
        </div>
        <div className="quick-stat-footer">
          <div><strong>4.8</strong><span>{t('avgRatingStat')}</span></div>
          <div><strong>12 min</strong><span>{t('avgPickupEta')}</span></div>
        </div>
      </div>
    </div>

    <div className="panel table-panel">
      <SectionTitle title={t('recentBookings')} sub={t('dispatchOverviewSub')} action={<Pill tone="blue">{t('seeAll')}</Pill>}/>
      <BookingsTable bookings={bookings.slice(0,4)} t={t} language={language}/>
    </div>
  </div>;
}

function BookingsTable({bookings,t,language}) {
  return <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>{t('thBooking')}</th>
          <th>{t('thPassenger')}</th>
          <th>{t('thJourney')}</th>
          <th>{t('thDriver')}</th>
          <th>{t('thFare')}</th>
          <th>{t('thStatus')}</th>
        </tr>
      </thead>
      <tbody>
        {bookings.map(b=>(
          <tr key={b.id}>
            <td><b>{b.id}</b><small>{b.time}</small></td>
            <td>{b.passenger}</td>
            <td>
              <div className="journey-cell">
                <span>{b.from}</span>
                <span>{b.to}</span>
              </div>
            </td>
            <td>{b.driver}</td>
            <td><b>{money(b.fare)}</b></td>
            <td><Status status={b.status} lang={language}/></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>;
}

function DispatchPage({bookings,t,language}) {
  const [selected,setSelected]=useState(bookings[0]?.id);
  const [assigned,setAssigned]=useState({});
  const current = bookings.find(b=>b.id===selected);

  return <div className="page">
    <SectionTitle
      eyebrow={t('operationsCentreEyebrow')}
      title={t('liveDispatchTitle')}
      sub={t('liveDispatchSub')}
      action={<Pill tone="green"><span className="status-dot"/> {t('dispatchActivePill')}</Pill>}
    />
    <div className="dispatch-layout">
      <div className="panel dispatch-list">
        <div className="dispatch-list-head">
          <b>{t('newRideRequests')}</b>
          <Pill tone="blue">{bookings.filter(b=>b.status!=="Completed").length} {t('activeCountBadge')}</Pill>
        </div>
        {bookings.filter(b=>b.status!=="Completed").map(b=>(
          <button className={`dispatch-item ${selected===b.id?"selected":""}`} key={b.id} onClick={()=>setSelected(b.id)}>
            <div className="dispatch-item-top">
              <b>{b.id}</b>
              <Status status={b.status} lang={language}/>
            </div>
            <span>{b.passenger}</span>
            <div className="dispatch-route">
              <MapPin size={13}/>{b.from}<ArrowRight size={12}/>{b.to}
            </div>
            <strong>{money(b.fare)}</strong>
          </button>
        ))}
      </div>

      <div className="panel dispatch-detail">
        {current ? (
          <>
            <div className="detail-top">
              <div>
                <span className="eyebrow">{t('selectedBookingEyebrow')}</span>
                <h2>{current.id}</h2>
              </div>
              <Status status={current.status} lang={language}/>
            </div>
            <div className="detail-route">
              <div>
                <i className="pickup-dot"/>
                <span>{t('pickupSmall')}</span>
                <b>{current.from}</b>
              </div>
              <div>
                <i className="drop-dot"/>
                <span>{t('dropoffSmall')}</span>
                <b>{current.to}</b>
              </div>
            </div>
            <div className="detail-facts">
              <div>
                <span>{t('thPassenger')}</span>
                <b>{current.passenger}</b>
              </div>
              <div>
                <span>{t('thFare')}</span>
                <b>{money(current.fare)}</b>
              </div>
              <div>
                <span>{t('thStatus')}</span>
                <b>{current.status}</b>
              </div>
            </div>
            <h3>{t('assignADriverTitle')}</h3>
            <div className="driver-choices">
              {drivers.filter(d=>d.status!=="Offline").map(d=>(
                <button
                  key={d.id}
                  className={`driver-choice ${assigned[current.id]===d.id?"chosen":""}`}
                  onClick={()=>setAssigned(a=>({...a,[current.id]:d.id}))}
                >
                  <Avatar initials={d.initials} online/>
                  <div>
                    <b>{d.name}</b>
                    <span>{d.area} · ★ {d.rating}</span>
                  </div>
                  {assigned[current.id]===d.id ? (
                    <CheckCircle2 size={19}/>
                  ) : (
                    <span className="driver-distance">{d.status==="Online"?t('legendAvailable'):t('legendOnTrip')}</span>
                  )}
                </button>
              ))}
            </div>
            <Button block disabled={!assigned[current.id]} onClick={()=>alert(`${assigned[current.id]} assigned to ${current.id} (demo).`)}>
              {t('confirmAssignmentBtn')} <ArrowRight size={15}/>
            </Button>
          </>
        ) : (
          <div className="empty-state">{t('selectBookingEmpty')}</div>
        )}
      </div>
    </div>
  </div>;
}

function DriversPage({t,language}) {
  const [q,setQ]=useState("");
  const [status,setStatus]=useState("All");
  const [showAdd,setShowAdd]=useState(false);

  const list = drivers.filter(d=>(status==="All"||d.status===status)&&d.name.toLowerCase().includes(q.toLowerCase()));

  return <div className="page">
    <SectionTitle
      eyebrow={t('sideOperations')}
      title={t('driverManagementTitle')}
      sub={t('driverManagementSub')}
      action={<Button onClick={()=>setShowAdd(!showAdd)}><Plus size={16}/> {t('addDriverBtn')}</Button>}
    />
    {showAdd && (
      <div className="panel add-driver">
        <b>{t('registerNewDriverTitle')}</b>
        <p>{t('driverWorkflowDesc')}</p>
        <div className="inline-fields">
          <input placeholder={t('driverNamePlaceholder')}/>
          <input placeholder={t('mobileNumberPlaceholder')}/>
          <Button onClick={()=>{setShowAdd(false);alert("Demo: driver registration submitted.");}}>{t('continueBtn')}</Button>
        </div>
      </div>
    )}
    <div className="stats-grid">
      <Stat label={t('totalRegistered')} value="42" icon={Users}/>
      <Stat label={t('onlineNow')} value="24" icon={Activity} accent="amber"/>
      <Stat label={t('pendingVerification')} value="06" icon={ShieldCheck} accent="purple"/>
    </div>
    <div className="panel table-panel">
      <div className="table-toolbar">
        <Field icon={Search} value={q} onChange={setQ} placeholder={t('searchDriverPlaceholder')}/>
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="All">{t('filterAll')}</option>
          <option value="Online">Online</option>
          <option value="On trip">On trip</option>
          <option value="Offline">Offline</option>
        </select>
        <Button variant="outline"><Filter size={15}/> {t('filtersBtn')}</Button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t('thDriver')}</th>
              <th>{t('thVehicleId')}</th>
              <th>{t('thServiceArea')}</th>
              <th>{t('thRating')}</th>
              <th>{t('thTripsCount')}</th>
              <th>{t('thAvailability')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map(d=>(
              <tr key={d.id}>
                <td>
                  <div className="driver-table-cell">
                    <Avatar initials={d.initials}/>
                    <div><b>{d.name}</b><small>{d.id}</small></div>
                  </div>
                </td>
                <td>{d.vehicle}</td>
                <td>{d.area}</td>
                <td>★ {d.rating}</td>
                <td>{d.trips}</td>
                <td><Status status={d.status} lang={language}/></td>
                <td>
                  <button className="more-btn" onClick={()=>alert(`${d.name}\n${d.id}\n${d.area}`)}>
                    <MoreHorizontal size={18}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>;
}

function PassengersPage({t}) {
  const people=[
    ["Ananya Das","+91 98••• 4210","12","₹1,240","AD"],
    ["Rahul Sen","+91 90••• 1182","8","₹980","RS"],
    ["Mita Roy","+91 83••• 6209","6","₹640","MR"],
    ["Arindam Paul","+91 70••• 3314","4","₹520","AP"]
  ];

  return <div className="page">
    <SectionTitle eyebrow={t('customerDirectoryEyebrow')} title={t('passengersTitle')} sub={t('passengersSub')}/>
    <div className="stats-grid">
      <Stat label={t('totalPassengers')} value="1,284" icon={Users}/>
      <Stat label={t('newThisMonth')} value="186" icon={TrendingUp} accent="amber"/>
      <Stat label={t('repeatCustomers')} value="38%" icon={Activity} accent="purple"/>
    </div>
    <div className="panel table-panel">
      <div className="table-toolbar">
        <Field icon={Search} placeholder={t('searchPassengerPlaceholder')}/>
        <Button variant="outline"><Filter size={15}/> {t('filtersBtn')}</Button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t('thPassenger')}</th>
              <th>{t('mobileNumberLabel')}</th>
              <th>{t('thTripsCount')}</th>
              <th>{t('thBookingValue')}</th>
              <th>{t('thAccountStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {people.map(p=>(
              <tr key={p[0]}>
                <td>
                  <div className="driver-table-cell">
                    <Avatar initials={p[4]}/>
                    <b>{p[0]}</b>
                  </div>
                </td>
                <td>{p[1]}</td>
                <td>{p[2]}</td>
                <td><b>{p[3]}</b></td>
                <td><Pill tone="green">Active</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>;
}

function FareSettings({t}) {
  const [fares,setFares]=useState([
    {route:"Station → Pakhiralay",distance:"Approx. 4 km",fare:100},
    {route:"Station → Chupi",distance:"Approx. 5 km",fare:140},
    {route:"Purbasthali Market → Station",distance:"Approx. 2 km",fare:80},
    {route:"Purbasthali → Kasthashali",distance:"Approx. 6 km",fare:160}
  ]);

  return <div className="page">
    <SectionTitle
      eyebrow={t('pricingControlEyebrow')}
      title={t('fareSettingsTitle')}
      sub={t('fareSettingsSub')}
      action={<Button onClick={()=>alert("Fare changes saved locally.")}>{t('saveChangesBtn')}</Button>}
    />
    <div className="notice">
      <ShieldCheck size={18}/>
      <div>
        <b>{t('keepFaresTransparent')}</b>
        <span>{t('fareTransparencyNotice')}</span>
      </div>
    </div>
    <div className="panel fare-panel">
      {fares.map((f,i)=>(
        <div className="fare-row" key={f.route}>
          <div>
            <b>{f.route}</b>
            <span>{f.distance}</span>
          </div>
          <label>
            <span>{t('indicativeFareLabel')}</span>
            <div className="fare-input">
              <span>₹</span>
              <input
                type="number"
                value={f.fare}
                onChange={e=>setFares(a=>a.map((x,j)=>i===j?{...x,fare:Number(e.target.value)}:x))}
              />
            </div>
          </label>
          <Pill tone="green">Active</Pill>
        </div>
      ))}
      <button className="add-route" onClick={()=>setFares(a=>[...a,{route:"New route",distance:"Set distance",fare:0}])}>
        <Plus size={16}/> {t('addRouteFareBtn')}
      </button>
    </div>
  </div>;
}

function PartnersPage({t}) {
  const partners=[
    ["Pakhiralay Eco Tourism","Homestay","Pakhiralay","Active"],
    ["Riverbank Guest House","Guest house","Purbasthali","Active"],
    ["Chupi Birding Tours","Tour operator","Chupi","Pending"]
  ];

  return <div className="page">
    <SectionTitle
      eyebrow={t('sideOperations')}
      title={t('businessPartnersTitle')}
      sub={t('businessPartnersSub')}
      action={<Button onClick={()=>alert("Partner onboarding ready.")}><Plus size={16}/> {t('addPartnerBtn')}</Button>}
    />
    <div className="partner-grid">
      {partners.map((p,i)=>(
        <div className="panel partner-card" key={p[0]}>
          <div className="partner-symbol">{i===0?"🏡":i===1?"🛎️":"🦜"}</div>
          <Pill tone={p[3]==="Active"?"green":"amber"}>{p[3]}</Pill>
          <h3>{p[0]}</h3>
          <span>{p[1]} · {p[2]}</span>
          <div className="partner-bottom">
            <small>{t('referralQrLabel')} · {p[3]==="Active"?"Generated":t('awaitingApproval')}</small>
            <button className="text-action" onClick={()=>alert(p[0])}>
              {t('viewDetailsBtn')} <ArrowRight size={13}/>
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>;
}

function ReportsPage({t}) {
  return <div className="page">
    <SectionTitle
      eyebrow={t('sideOperations')}
      title={t('reportsTitle')}
      sub={t('reportsSub')}
      action={<Button variant="outline"><Download size={15}/> {t('exportDataBtn')}</Button>}
    />
    <div className="stats-grid">
      <Stat label={t('completedTrips')} value="1,248" change="+18% this month" icon={CarFront}/>
      <Stat label={t('grossBookingValue')} value="₹1.82L" change="+11% this month" icon={CircleDollarSign} accent="amber"/>
      <Stat label={t('repeatBookingRate')} value="38%" change="+4.2 pts" icon={Users} accent="purple"/>
    </div>
    <div className="panel chart-panel">
      <SectionTitle title={t('bookingsByDayTitle')} sub={t('illustrativeEarningsSub')}/>
      <div className="bar-chart large">
        {[42,62,48,76,58,94,71].map((v,i)=>(
          <div className="bar-column" key={i}>
            <div className="bar" style={{height:v+"%"}}/>
            <small>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small>
          </div>
        ))}
      </div>
    </div>
    <div className="report-insights">
      <div className="panel insight">
        <span className="insight-icon amber"><Clock3/></span>
        <b>{t('peakWindowInsight')}</b>
        <strong>9:00 AM – 11:30 AM</strong>
        <p>{t('peakWindowSub')}</p>
      </div>
      <div className="panel insight">
        <span className="insight-icon green"><MapPin/></span>
        <b>{t('topRouteInsight')}</b>
        <strong>Station → Pakhiralay</strong>
        <p>{t('topRouteSub')}</p>
      </div>
      <div className="panel insight">
        <span className="insight-icon purple"><Star/></span>
        <b>{t('serviceQualityInsight')}</b>
        <strong>4.8 / 5.0</strong>
        <p>{t('serviceQualitySub')}</p>
      </div>
    </div>
  </div>;
}

function SettingsPage({t}) {
  const [toggles,setToggles]=useState({auto:true,whatsapp:true,guest:false,maintenance:false});
  const rows=[
    [t('autoDispatchToggle'),t('autoDispatchSub'),"auto"],
    [t('whatsappToggle'),t('whatsappSub'),"whatsapp"],
    [t('guestBookingsToggle'),t('guestBookingsSub'),"guest"],
    [t('maintenanceToggle'),t('maintenanceSub'),"maintenance"]
  ];

  return <div className="page">
    <SectionTitle eyebrow={t('sideOperations')} title={t('platformSettingsTitle')} sub={t('platformSettingsSub')}/>
    <div className="panel settings-panel">
      {rows.map(([rTitle,rSub,key])=>(
        <div className="toggle-row" key={key}>
          <div>
            <b>{rTitle}</b>
            <span>{rSub}</span>
          </div>
          <button
            className={`toggle ${toggles[key]?"on":""}`}
            onClick={()=>setToggles(a=>({...a,[key]:!a[key]}))}
            aria-label={rTitle}
          >
            <i/>
          </button>
        </div>
      ))}
    </div>
    <div className="notice">
      <ShieldCheck size={18}/>
      <div>
        <b>{t('securityNoticeTitle')}</b>
        <span>{t('securityNoticeDesc')}</span>
      </div>
    </div>
  </div>;
}

function AdminPortal({active,bookings,t,language}) {
  if(active==="Live dispatch")return <DispatchPage bookings={bookings} t={t} language={language}/>;
  if(active==="Bookings")return <div className="page">
    <SectionTitle eyebrow={t('sideOperations')} title={t('myBookingsTitle')} sub={t('dispatchOverviewSub')}/>
    <div className="panel table-panel">
      <BookingsTable bookings={bookings} t={t} language={language}/>
    </div>
  </div>;
  if(active==="Drivers")return <DriversPage t={t} language={language}/>;
  if(active==="Passengers")return <PassengersPage t={t}/>;
  if(active==="Fare settings")return <FareSettings t={t}/>;
  if(active==="Partners")return <PartnersPage t={t}/>;
  if(active==="Reports")return <ReportsPage t={t}/>;
  if(active==="Settings")return <SettingsPage t={t}/>;
  return <AdminOverview bookings={bookings} t={t} language={language}/>;
}

function BookingModal({booking,onClose,onConfirm,t}) {
  const [phone,setPhone]=useState("");
  const [name,setName]=useState("");
  const [passengers,setPassengers]=useState("2 passengers");
  const [rideType,setRideType]=useState("Standard toto");
  const [confirmed,setConfirmed]=useState(false);

  if(!booking)return null;
  const fare = rawDestinations.find(d=>d.nameEn===booking.to || d.nameBn===booking.to)?.fare || 100;

  return <div className="modal-backdrop" onClick={onClose}>
    <div className="booking-modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true">
      <div className="modal-head">
        <div>
          <span className="eyebrow">{t('newRideRequestModalEyebrow')}</span>
          <h2>{confirmed?t('requestReceivedTitle'):t('confirmYourJourneyTitle')}</h2>
        </div>
        <IconButton onClick={onClose} title="Close"><X size={18}/></IconButton>
      </div>

      {confirmed ? (
        <div className="confirmation">
          <div className="confirmation-icon"><CheckCircle2 size={32}/></div>
          <h3>{t('youAreOnYourWay')}</h3>
          <p>{t('bookingCreatedSuccessDesc')}</p>
          <div className="booking-id">TOTOROUTE · TR-2052</div>
          <Button block onClick={onClose}>{t('doneBtn')}</Button>
        </div>
      ) : (
        <>
          <div className="modal-route">
            <div>
              <i className="pickup-dot"/>
              <span>
                <small>{t('pickupSmall')}</small>
                <b>{booking.from}</b>
              </span>
            </div>
            <div>
              <i className="drop-dot"/>
              <span>
                <small>{t('dropoffSmall')}</small>
                <b>{booking.to}</b>
              </span>
            </div>
          </div>
          <div className="modal-fields">
            <Field label={t('yourNameLabel')} value={name} onChange={setName} placeholder={t('yourNamePlaceholder')}/>
            <Field label={t('mobileNumberLabel')} value={phone} onChange={setPhone} placeholder="+91 98765 43210" type="tel"/>
            <label className="field-wrap">
              <span className="field-label">{t('passengersSelectLabel')}</span>
              <select value={passengers} onChange={e=>setPassengers(e.target.value)}>
                <option value="1 passenger">1 passenger</option>
                <option value="2 passengers">2 passengers</option>
                <option value="3 passengers">3 passengers</option>
                <option value="4 passengers">4 passengers</option>
              </select>
            </label>
            <label className="field-wrap">
              <span className="field-label">{t('rideTypeSelectLabel')}</span>
              <select value={rideType} onChange={e=>setRideType(e.target.value)}>
                <option value="Standard toto">Standard toto</option>
                <option value="Tourist sightseeing">Tourist sightseeing</option>
                <option value="Round trip">Round trip</option>
              </select>
            </label>
          </div>
          <div className="fare-summary">
            <span>{t('indicativeFareLabel')}</span>
            <strong>{money(fare)}</strong>
            <small>{t('finalFareNote')}</small>
          </div>
          <Button
            block
            disabled={!name.trim() || phone.replace(/\D/g,"").length < 10}
            onClick={()=>{
              setConfirmed(true);
              onConfirm?.({name,phone,from:booking.from,to:booking.to,fare});
            }}
          >
            {t('requestATotoBtn')} <ArrowRight size={16}/>
          </Button>
          <p className="modal-terms">
            <ShieldCheck size={13}/> {t('bookingTermsNotice')}
          </p>
        </>
      )}
    </div>
  </div>;
}

function AuthModal({isOpen, onClose, onLogin, t, language}) {
  const [role, setRole] = useState("passenger"); // "passenger" | "driver" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const demoName = name.trim() || (role==="driver" ? "Suman Ghosh" : role==="admin" ? "Platform Admin" : "Ananya Das");
    onLogin({ role, name: demoName, email: email || "user@totoroute.in" });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="booking-modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <span className="eyebrow">{language==="বাংলা" ? "নিরাপদ সাইন ইন" : "SECURE SIGN IN"}</span>
            <h2>{language==="বাংলা" ? "অ্যাকাউন্টে প্রবেশ করুন" : "Sign In to TotoRoute"}</h2>
          </div>
          <IconButton onClick={onClose} title="Close"><X size={18}/></IconButton>
        </div>

        <div className="filter-tabs" style={{marginBottom:"20px"}}>
          <button className={role==="passenger"?"active":""} onClick={()=>setRole("passenger")}>
            {language==="বাংলা" ? "যাত্রী (Passenger)" : "Passenger"}
          </button>
          <button className={role==="driver"?"active":""} onClick={()=>setRole("driver")}>
            {language==="বাংলা" ? "চালক (Driver)" : "Driver Partner"}
          </button>
          <button className={role==="admin"?"active":""} onClick={()=>setRole("admin")}>
            {language==="বাংলা" ? "অ্যাডমিন (Admin)" : "Operations Admin"}
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{display:"grid", gap:"14px"}}>
          <Field label={language==="বাংলা" ? "নাম (ঐচ্ছিক)" : "Your Name (Optional)"} value={name} onChange={setName} placeholder={role==="driver"?"Suman Ghosh":role==="admin"?"Admin User":"Ananya Das"}/>
          <Field label={language==="বাংলা" ? "ইমেইল বা মোবাইল নম্বর" : "Email or Mobile Number"} value={email} onChange={setEmail} placeholder="user@totoroute.in" type="text"/>
          <Field label={language==="বাংলা" ? "পাসওয়ার্ড" : "Password"} value={password} onChange={setPassword} placeholder="••••••••" type="password"/>
          <Button block type="submit">
            <Lock size={16}/> {language==="বাংলা" ? "সাইন ইন করুন" : "Sign In"} <ArrowRight size={16}/>
          </Button>
        </form>

        <p className="modal-terms" style={{marginTop:"16px"}}>
          <ShieldCheck size={13}/> {language==="বাংলা" ? "আপনার ডেটা সম্পূর্ণ সুরক্ষিত এবং এনক্রিপ্ট করা।" : "Your data is secured with encrypted hashing."}
        </p>
      </div>
    </div>
  );
}

function Toast({message,onClose}) {
  if(!message)return null;
  return <div className="toast" role="alert">
    <CheckCircle2 size={17}/>
    <span>{message}</span>
    <button onClick={onClose} aria-label="Close notification"><X size={14}/></button>
  </div>;
}

export default function App() {
  const [user, setUser] = useState({ role: "passenger", name: "Ananya Das", email: "ananya@totoroute.in" });
  const [active,setActive]=useState("Home");
  const [language,setLanguage]=useState("EN");
  const [bookings,setBookings]=useState(initialBookings);
  const [bookingRequest,setBookingRequest]=useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast,setToast]=useState("");

  const t = (key) => translate(language, key);

  const notify = () => {
    setToast(t('notificationsCaughtUp'));
    setTimeout(()=>setToast(""), 2600);
  };

  const portal = user ? user.role : "passenger";

  const handleLogin = (userData) => {
    setUser(userData);
    if (userData.role === "driver") setActive("Dashboard");
    else if (userData.role === "admin") setActive("Overview");
    else setActive("Home");
    setToast(language==="বাংলা" ? `স্বাগতম, ${userData.name}!` : `Welcome back, ${userData.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setAuthOpen(true);
    setToast(language==="বাংলা" ? "সফলভাবে লগআউট হয়েছে।" : "Signed out successfully.");
  };

  const startBooking = (b) => setBookingRequest(b);

  const confirmBooking = (data) => {
    const newRecord = {
      id: "TR-2052",
      passenger: data.name,
      phone: data.phone,
      from: data.from,
      to: data.to,
      fare: data.fare,
      driver: language==="বাংলা" ? "চালক বরাদ্দের অপেক্ষায়" : "Awaiting assignment",
      status: "Pending",
      time: language==="বাংলা" ? "এখনই" : "Just now",
      type: "Local ride"
    };
    setBookings(bs => [newRecord, ...bs]);
    setToast(language==="বাংলা" ? "আপনার রাইডের অনুরোধ সফলভাবে তৈরি হয়েছে।" : "Your ride request has been created.");
  };

  return (
    <>
      <AppShell
        portal={portal}
        active={active}
        setActive={setActive}
        user={user}
        onOpenAuth={()=>setAuthOpen(true)}
        language={language}
        setLanguage={setLanguage}
        notify={notify}
        t={t}
      >
        {portal === "passenger" ? (
          <PassengerPortal active={active} setActive={setActive} bookings={bookings} onBook={startBooking} t={t} language={language}/>
        ) : portal === "driver" ? (
          <DriverPortal active={active} bookings={bookings} user={user} onLogout={handleLogout} t={t} language={language}/>
        ) : (
          <AdminPortal active={active} bookings={bookings} t={t} language={language}/>
        )}
      </AppShell>
      <BookingModal booking={bookingRequest} onClose={()=>setBookingRequest(null)} onConfirm={confirmBooking} t={t}/>
      <AuthModal isOpen={authOpen} onClose={()=>setAuthOpen(false)} onLogin={handleLogin} t={t} language={language}/>
      <Toast message={toast} onClose={()=>setToast("")}/>
    </>
  );
}
