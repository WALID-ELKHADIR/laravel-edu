import { useState, useEffect, useRef, useCallback } from "react";

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const C = {
  bg:"#09090f",surf:"#111118",card:"#16161f",card2:"#1c1c28",
  border:"#252535",accent:"#FF4500",a2:"#FF6B35",
  teal:"#00D4AA",purple:"#8B5CF6",blue:"#3B82F6",
  pink:"#EC4899",cyan:"#06B6D4",lime:"#84CC16",
  text:"#F0EDE8",muted:"#7A7991",faint:"#2a2a3a",
  green:"#22C55E",amber:"#F59E0B",red:"#EF4444",yellow:"#EAB308",
};

// ─── STORAGE KEYS ────────────────────────────────────────────────────────────
// CLÉ FIXE par navigateur — ne change pas au refresh
// On utilise une clé stable "_uid" qui persiste dans localStorage
function getOrCreateUserId() {
  try {
    let uid = localStorage.getItem("_laraveledu_uid");
    if (!uid) {
      uid = "u_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("_laraveledu_uid", uid);
    }
    return uid;
  } catch {
    return "u_default";
  }
}

// ─── CURRICULUM (structure initiale — sans état done) ────────────────────────
const INIT_MODULES = [
  { id:1,  icon:"🚀", title:"Introduction à Laravel",      sub:"Comprendre l'écosystème",       level:"Débutant",      color:C.accent,  duration:"2h",  xp:100,
    lessons:[
      {id:"1-1",title:"C'est quoi un Framework PHP ?",    type:"theory",   xp:20},
      {id:"1-2",title:"Présentation de Laravel",           type:"theory",   xp:20},
      {id:"1-3",title:"Laravel vs PHP natif",              type:"practice", xp:25},
      {id:"1-4",title:"Architecture MVC",                  type:"visual",   xp:25},
      {id:"1-5",title:"Quiz — Introduction",               type:"quiz",     xp:30},
    ]},
  { id:2,  icon:"⚙️", title:"Installation & Configuration",sub:"Préparer son environnement",    level:"Débutant",      color:C.teal,    duration:"3h",  xp:150,
    lessons:[
      {id:"2-1",title:"PHP, Composer & prérequis",         type:"theory",   xp:20},
      {id:"2-2",title:"Créer un projet Laravel",           type:"practice", xp:30},
      {id:"2-3",title:"Le fichier .env",                   type:"theory",   xp:20},
      {id:"2-4",title:"Architecture des dossiers",         type:"visual",   xp:25},
      {id:"2-5",title:"Artisan CLI — toutes les commandes",type:"practice", xp:30},
      {id:"2-6",title:"Quiz — Installation",               type:"quiz",     xp:35},
    ]},
  { id:3,  icon:"🛣️", title:"Routing",                     sub:"Définir les URLs",              level:"Débutant",      color:C.purple,  duration:"3h",  xp:150,
    lessons:[
      {id:"3-1",title:"Routes GET POST PUT DELETE",        type:"practice", xp:30},
      {id:"3-2",title:"Route::resource — 7 routes en 1",  type:"practice", xp:30},
      {id:"3-3",title:"Paramètres & contraintes",          type:"practice", xp:25},
      {id:"3-4",title:"Routes nommées & groupes",          type:"theory",   xp:20},
      {id:"3-5",title:"Challenge — Routing complet",       type:"challenge",xp:50},
      {id:"3-6",title:"Quiz — Routing",                    type:"quiz",     xp:30},
    ]},
  { id:4,  icon:"🎮", title:"Controllers",                  sub:"La logique applicative",        level:"Débutant",      color:C.blue,    duration:"3h",  xp:150,
    lessons:[
      {id:"4-1",title:"Créer un contrôleur",               type:"practice", xp:25},
      {id:"4-2",title:"Les 7 méthodes CRUD",               type:"practice", xp:35},
      {id:"4-3",title:"Request — données du formulaire",   type:"practice", xp:25},
      {id:"4-4",title:"Route Model Binding",               type:"theory",   xp:25},
      {id:"4-5",title:"Redirect & Flash messages",         type:"practice", xp:20},
      {id:"4-6",title:"Quiz — Controllers",                type:"quiz",     xp:30},
    ]},
  { id:5,  icon:"🎨", title:"Blade Templates",              sub:"L'affichage élégant",           level:"Débutant",      color:C.pink,    duration:"3h",  xp:150,
    lessons:[
      {id:"5-1",title:"Syntaxe Blade essentielle",         type:"theory",   xp:25},
      {id:"5-2",title:"Conditions & boucles",              type:"practice", xp:30},
      {id:"5-3",title:"Layouts & héritage @extends",       type:"practice", xp:30},
      {id:"5-4",title:"Composants & @include",             type:"practice", xp:25},
      {id:"5-5",title:"Quiz — Blade",                      type:"quiz",     xp:30},
    ]},
  { id:6,  icon:"🗄️", title:"Migrations & Base de données", sub:"Gérer le schéma",             level:"Intermédiaire", color:C.amber,   duration:"4h",  xp:200,
    lessons:[
      {id:"6-1",title:"Créer une migration",               type:"practice", xp:30},
      {id:"6-2",title:"Types de colonnes — référence",     type:"theory",   xp:20},
      {id:"6-3",title:"Foreign keys & contraintes",        type:"practice", xp:30},
      {id:"6-4",title:"Seeders & Factories",               type:"practice", xp:35},
      {id:"6-5",title:"Commandes migrate:*",               type:"practice", xp:20},
      {id:"6-6",title:"Quiz — Migrations",                 type:"quiz",     xp:35},
    ]},
  { id:7,  icon:"⚡", title:"Eloquent ORM",                  sub:"La magie de la BDD",           level:"Intermédiaire", color:C.green,   duration:"5h",  xp:250,
    lessons:[
      {id:"7-1",title:"Active Record — le concept",        type:"theory",   xp:25},
      {id:"7-2",title:"CRUD complet avec Eloquent",        type:"practice", xp:35},
      {id:"7-3",title:"Relations hasOne & hasMany",        type:"visual",   xp:40},
      {id:"7-4",title:"belongsTo & belongsToMany",         type:"practice", xp:40},
      {id:"7-5",title:"Eager Loading — éviter N+1",        type:"practice", xp:35},
      {id:"7-6",title:"Scopes, Mutators & Accessors",      type:"theory",   xp:30},
      {id:"7-7",title:"Challenge — Blog avec Eloquent",    type:"challenge",xp:60},
    ]},
  { id:8,  icon:"🛡️", title:"Middleware & Sécurité",         sub:"Filtrer les requêtes",         level:"Intermédiaire", color:C.cyan,    duration:"2h",  xp:120,
    lessons:[
      {id:"8-1",title:"Qu'est-ce qu'un middleware ?",      type:"theory",   xp:20},
      {id:"8-2",title:"Middleware intégrés Laravel",       type:"theory",   xp:20},
      {id:"8-3",title:"Créer un middleware custom",        type:"practice", xp:40},
      {id:"8-4",title:"Quiz — Middleware",                 type:"quiz",     xp:30},
    ]},
  { id:9,  icon:"🔐", title:"Authentication",                sub:"Sécuriser l'application",      level:"Intermédiaire", color:C.red,     duration:"4h",  xp:200,
    lessons:[
      {id:"9-1",title:"Laravel Breeze — installation",     type:"practice", xp:30},
      {id:"9-2",title:"Login, Register, Logout",           type:"practice", xp:30},
      {id:"9-3",title:"Gates & Policies",                  type:"theory",   xp:35},
      {id:"9-4",title:"Sanctum — API tokens",              type:"practice", xp:40},
      {id:"9-5",title:"Quiz — Authentication",             type:"quiz",     xp:35},
    ]},
  { id:10, icon:"✅", title:"Validation",                    sub:"Sécuriser les données",        level:"Intermédiaire", color:C.lime,    duration:"3h",  xp:150,
    lessons:[
      {id:"10-1",title:"Règles de validation",             type:"theory",   xp:25},
      {id:"10-2",title:"Form Requests personnalisés",      type:"practice", xp:35},
      {id:"10-3",title:"Afficher les erreurs en Blade",    type:"practice", xp:30},
      {id:"10-4",title:"Challenge — Validation avancée",   type:"challenge",xp:50},
      {id:"10-5",title:"Quiz — Validation",                type:"quiz",     xp:35},
    ]},
  { id:11, icon:"🌐", title:"API REST avec Laravel",          sub:"Construire des APIs modernes", level:"Avancé",        color:C.purple,  duration:"6h",  xp:300,
    lessons:[
      {id:"11-1",title:"Créer une API REST complète",      type:"practice", xp:35},
      {id:"11-2",title:"API Resources — transformer les données",type:"practice",xp:35},
      {id:"11-3",title:"Pagination, filtres & tri",        type:"theory",   xp:25},
      {id:"11-4",title:"Auth API avec Sanctum",            type:"practice", xp:40},
      {id:"11-5",title:"Mini-projet : API Blog complète",  type:"project",  xp:100},
    ]},
  { id:12, icon:"🏆", title:"Projet Final — Mini CMS",        sub:"Tout mettre en pratique",      level:"Expert",        color:C.accent,  duration:"10h", xp:500,
    lessons:[
      {id:"12-1",title:"Architecture du projet CMS",       type:"theory",   xp:30},
      {id:"12-2",title:"Auth + CRUD Articles",             type:"project",  xp:100},
      {id:"12-3",title:"Upload d'images & stockage",       type:"project",  xp:80},
      {id:"12-4",title:"API REST du CMS",                  type:"project",  xp:100},
      {id:"12-5",title:"Tests, déploiement & bonnes pratiques",type:"project",xp:100},
    ]},
];

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────
// On stocke UNIQUEMENT les IDs des leçons terminées — simple et fiable
// Structure : { "1-1": true, "1-2": true, ... }
// Chaque visiteur a ses propres clés grâce à son UID unique

function loadDoneSet(uid) {
  try {
    const raw = localStorage.getItem(`_led_done_${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null) return parsed;
    return {};
  } catch {
    return {};
  }
}

function saveDoneSet(uid, doneSet) {
  try {
    localStorage.setItem(`_led_done_${uid}`, JSON.stringify(doneSet));
  } catch {}
}

function loadNotes(uid) {
  try {
    const raw = localStorage.getItem(`_led_notes_${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotes(uid, notes) {
  try {
    localStorage.setItem(`_led_notes_${uid}`, JSON.stringify(notes));
  } catch {}
}

// ─── MERGE DONE STATE INTO MODULES ───────────────────────────────────────────
// On combine la structure statique (INIT_MODULES) avec l'état done (doneSet)
// IMPORTANT : locked se calcule APRÈS avoir mergé done, pas avant
function buildModules(doneSet) {
  const merged = INIT_MODULES.map(m => ({
    ...m,
    lessons: m.lessons.map(l => ({
      ...l,
      done: !!doneSet[l.id],
    })),
  }));

  // Calcul du locked basé sur les vrais états done
  return merged.map((m, i) => {
    const done = m.lessons.filter(l => l.done).length;
    const pct  = m.lessons.length ? Math.round(done / m.lessons.length * 100) : 0;
    // Premier module toujours débloqué
    // Les suivants : débloqués si TOUTES les leçons du précédent sont done
    const prevComplete = i === 0 ? true : merged[i - 1].lessons.every(l => l.done);
    return { ...m, progress: pct, locked: !prevComplete };
  });
}

// ─── ALL LESSON CONTENT ───────────────────────────────────────────────────────
const LESSONS = {

/* ══════════════ MODULE 1 ══════════════ */
"1-1":{title:"C'est quoi un Framework PHP ?",badge:"Théorie",color:C.accent,
intro:"Avant Laravel, comprenons pourquoi les frameworks existent et quel problème ils résolvent.",
sections:[
  {icon:"🤔",h:"Définition",text:"Un <strong>framework</strong> est une boîte à outils structurée (code + conventions + architecture) qui accélère le développement. Le mot vient de l'anglais : <em>frame</em> (cadre) + <em>work</em> (travail). Il n'est pas un langage — c'est une surcouche sur PHP.",
   note:"Un framework impose une structure, ce qui garantit que tous les développeurs d'une équipe écrivent du code de la même façon."},
  {icon:"🍕",h:"L'analogie de la pizzeria",
   text:"Pour ouvrir une pizzeria :<br><br><strong>Sans framework</strong> → construire le four, fabriquer les ustensiles, inventer les recettes, concevoir le système de caisse... tout from scratch.<br><br><strong>Avec un framework</strong> → tu reçois un kit pro : four certifié, recettes éprouvées, système de caisse intégré. Tu te concentres sur tes pizzas.<br><br>Laravel = le kit professionnel du développeur PHP.",
  },
  {icon:"📦",h:"Ce que contient un framework PHP",
   cards:[
     {icon:"🛣️",title:"Routing",desc:"Système d'URLs qui redirige vers le bon code"},
     {icon:"🗄️",title:"ORM",desc:"Accès base de données orienté objet, sans SQL brut"},
     {icon:"🎨",title:"Templating",desc:"Moteur de vues pour séparer PHP et HTML"},
     {icon:"🔒",title:"Sécurité",desc:"CSRF, XSS, injection SQL — protections intégrées"},
     {icon:"🧪",title:"Testing",desc:"Outils de tests automatisés prêts à l'emploi"},
     {icon:"📧",title:"Mail & Cache",desc:"Envoi d'emails, mise en cache, files d'attente"},
   ]},
  {icon:"⚖️",h:"Comparaison — PHP natif vs Laravel",
   code:`// ❌ PHP natif — lire 10 articles publiés (7 lignes + risques)
$conn = mysqli_connect("localhost","root","","blog");
$sql  = "SELECT a.*,u.name FROM articles a JOIN users u ON a.user_id=u.id
         WHERE a.statut='publié' ORDER BY created_at DESC LIMIT 10";
$res  = mysqli_query($conn, $sql);
while($row = mysqli_fetch_assoc($res)){
    echo "<h2>" . htmlspecialchars($row['titre']) . "</h2>";
}
// Pas de pagination, pas de protection CSRF, couplage fort

// ✅ Laravel Eloquent — identique, mais en 1 ligne, sécurisé, paginé
$articles = Article::with('auteur')->where('statut','publié')->latest()->paginate(10);`
  },
  {icon:"🏆",h:"Frameworks PHP populaires",
   table:{headers:["Framework","Créé","ORM","Templates","Part de marché"],
     rows:[
       ["Laravel","2011","Eloquent","Blade","43.7% 🥇"],
       ["Symfony","2005","Doctrine","Twig","13.6% 🥈"],
       ["CodeIgniter","2006","Query Builder","PHP natif","14.9%"],
       ["Yii2","2014","ActiveRecord","Twig-like","~5%"],
     ]}},
],
quiz:[
  {q:"Qu'est-ce qu'un framework PHP ?",opts:["Un nouveau langage","Une boîte à outils structurée pour développer plus vite et mieux","Un serveur web","Un type de base de données"],ans:1,exp:"Un framework est une surcouche structurée sur PHP qui fournit routing, ORM, sécurité, templating... prêts à l'emploi."},
  {q:"Quelles sont les 3 raisons principales d'utiliser un framework ?",opts:["Rapidité, beauté, coût","Rapidité, organisation, maintenabilité","Sécurité, lenteur, complexité","Performance, design, couleurs"],ans:1,exp:"Rapidité (dev plus vite), Organisation (architecture MVC), Maintenabilité (évolutions et bugs plus faciles)."},
  {q:"Laravel représente quelle part du marché PHP ?",opts:["5%","13.6%","43.7%","80%"],ans:2,exp:"Laravel = ~43.7% des frameworks PHP — numéro 1 mondial devant CodeIgniter (14.9%) et Symfony (13.6%)."},
]},

"1-2":{title:"Présentation de Laravel",badge:"Théorie",color:C.accent,
intro:"Laravel est 'Le framework PHP pour les artisans du web'. Découvrons son histoire, ses forces et son écosystème riche.",
sections:[
  {icon:"📅",h:"Histoire & chiffres",
   text:"Créé par <strong>Taylor Otwell</strong> en <strong>2011</strong> comme alternative élégante à CodeIgniter. Aujourd'hui, Laravel est le framework PHP le plus populaire au monde.",
   stats:[{label:"Créé en",value:"2011",color:C.accent},{label:"GitHub ★",value:"77k+",color:C.green},{label:"Paquets",value:"15k+",color:C.blue},{label:"Marché",value:"43.7%",color:C.purple}]},
  {icon:"⚡",h:"Fonctionnalités clés",
   cards:[
     {icon:"🎯",title:"Eloquent ORM",desc:"Accès BD objet — relations hasOne, hasMany, belongsTo"},
     {icon:"🎨",title:"Blade",desc:"Templates puissants, héritage de layouts, composants"},
     {icon:"🛠️",title:"Artisan CLI",desc:"Génère modèles, contrôleurs, migrations en 1 commande"},
     {icon:"🔒",title:"Sécurité",desc:"CSRF, XSS, injection SQL — protégés par défaut"},
     {icon:"🧪",title:"Testing",desc:"PHPUnit + Pest intégrés, tests Feature et Unit"},
     {icon:"📧",title:"Mail & Notifications",desc:"SMTP, Mailgun, SES — email en quelques lignes"},
     {icon:"⏰",title:"Queues & Jobs",desc:"Traitement asynchrone — emails, imports, exports"},
     {icon:"🌐",title:"API REST",desc:"Sanctum, Resources, Versioning — APIs pro en minutes"},
   ]},
  {icon:"🌟",h:"L'écosystème officiel",
   code:`// Starter kits d'authentification
composer require laravel/breeze --dev    // Auth simple (Blade + Tailwind)
composer require laravel/jetstream       // Auth avancée (Teams, 2FA)

// Auth API
composer require laravel/sanctum         // Tokens API léggers

// Environnement de développement
composer require laravel/sail --dev      // Docker officiel Laravel

// Monitoring & Debug
composer require laravel/telescope --dev // Debugger professionnel

// Paiements
composer require laravel/cashier         // Stripe & Paddle`
  },
  {icon:"🗺️",h:"Ton parcours dans ce module",
   steps:[
     "✅ Module 1 — Introduction : comprendre l'écosystème",
     "⚙️ Module 2 — Installation : configurer son environnement",
     "🛣️ Module 3 — Routing : définir les URLs",
     "🎮 Module 4 — Controllers : gérer la logique",
     "🎨 Module 5 — Blade : créer les interfaces",
     "🗄️ Module 6 — Migrations : structurer la BD",
     "⚡ Module 7 — Eloquent : interagir avec la BD",
     "🔐 Module 8-9 — Middleware & Auth : sécuriser",
     "✅ Module 10 — Validation : protéger les données",
     "🌐 Module 11 — API REST : construire des APIs",
     "🏆 Module 12 — Projet Final : mini CMS complet",
   ]},
],
quiz:[
  {q:"Qui a créé Laravel ?",opts:["Mark Zuckerberg","Taylor Otwell","Rasmus Lerdorf","Fabien Potencier"],ans:1,exp:"Taylor Otwell a créé Laravel en 2011, d'abord pour ses propres projets, avant de le publier en open-source."},
  {q:"Quel est le slogan de Laravel ?",opts:["Code Less Do More","PHP Made Simple","Le framework PHP pour les artisans du web","Fast Secure Reliable"],ans:2,exp:"'The PHP Framework For Web Artisans' — pour les développeurs soucieux de la qualité du code."},
  {q:"Quel outil installe Laravel et gère ses dépendances ?",opts:["npm","Composer","pip","Maven"],ans:1,exp:"Composer est le gestionnaire de dépendances PHP. On installe Laravel via : composer create-project laravel/laravel."},
]},

"1-3":{title:"Laravel vs PHP natif",badge:"Pratique",color:C.accent,
intro:"Comparons les mêmes fonctionnalités en PHP natif vs Laravel pour comprendre concrètement l'apport du framework.",
sections:[
  {icon:"🔌",h:"Connexion à la base de données",
   code:`// ❌ PHP natif — configuration manuelle à chaque fichier
$pdo = new PDO("mysql:host=localhost;dbname=blog;charset=utf8","root","",
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);

// ✅ Laravel — configuré une fois dans .env, disponible partout
// DB_HOST=127.0.0.1  DB_DATABASE=blog  DB_USERNAME=root
// Pas de code de connexion — Laravel gère automatiquement !`},
  {icon:"📋",h:"Lire des données",
   code:`// ❌ PHP natif — 8 lignes, échappement manuel, pas de pagination
$stmt = $pdo->prepare("SELECT a.*,u.name FROM articles a JOIN users u
    ON a.user_id=u.id WHERE statut=? ORDER BY created_at DESC LIMIT 10");
$stmt->execute(['publié']);
$articles = $stmt->fetchAll();
foreach($articles as $a){
    echo "<h2>" . htmlspecialchars($a['titre']) . "</h2>";
    echo "<p>Par " . htmlspecialchars($a['name']) . "</p>";
}

// ✅ Laravel — 1 ligne, sécurisé, paginé, relations chargées
$articles = Article::with('auteur')->where('statut','publié')->latest()->paginate(10);
// Dans Blade : {{ $article->titre }}  ← escaping automatique !`},
  {icon:"📝",h:"Enregistrer un formulaire",
   code:`// ❌ PHP natif — non protégé contre CSRF !
if($_SERVER['REQUEST_METHOD']==='POST'){
    $titre = trim(htmlspecialchars($_POST['titre'] ?? ''));
    if(empty($titre)){ die("Titre requis"); }
    $stmt = $pdo->prepare("INSERT INTO articles (titre,user_id) VALUES (?,?)");
    $stmt->execute([$titre, $_SESSION['user_id']]);
    header("Location: /articles"); exit;
}

// ✅ Laravel — sécurisé, validé, élégant
public function store(Request $request){
    $data = $request->validate(['titre' => 'required|max:255']);
    // @csrf dans le form → protection CSRF automatique
    Article::create($data);
    return redirect()->route('articles.index')->with('success','Article créé !');
}`},
  {icon:"🔐",h:"Vérifier si un utilisateur est connecté",
   code:`// ❌ PHP natif — session manuelle dans CHAQUE fichier
session_start();
if(!isset($_SESSION['user_id'])){ header("Location: /login"); exit; }
$stmt = $pdo->prepare("SELECT * FROM users WHERE id=?");
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch();

// ✅ Laravel — middleware en une seule ligne dans les routes
Route::middleware('auth')->group(function(){
    Route::get('/dashboard', [DashController::class,'index']);
});
// Dans Blade :
@auth
    Bonjour {{ auth()->user()->name }} !
@endauth`},
],
quiz:[
  {q:"Que fait automatiquement la directive @csrf dans un formulaire Blade ?",opts:["Valide les champs","Génère un token de sécurité pour protéger contre les attaques CSRF","Chiffre le formulaire","Envoie les données par AJAX"],ans:1,exp:"@csrf génère un champ caché avec un token de sécurité. Laravel vérifie ce token à chaque soumission POST pour bloquer les attaques CSRF."},
  {q:"Quelle est la syntaxe Blade sécurisée pour afficher une variable ?",opts:["{{{ $var }}}","<?= $var ?>","{{ $var }}","{!! $var !!}"],ans:2,exp:"{{ $var }} échappe automatiquement le HTML (protection XSS). {!! $var !!} affiche le HTML brut — à utiliser uniquement pour du contenu de confiance."},
  {q:"Comment récupérer les articles publiés avec Eloquent ?",opts:["SELECT * FROM articles WHERE statut='publié'","Article::filter('publié')","Article::where('statut','publié')->get()","DB::articles()->published()"],ans:2,exp:"Article::where('statut','publié')->get() est la syntaxe Eloquent. Laravel génère le SQL préparé et sécurisé automatiquement."},
]},

"1-4":{title:"Architecture MVC",badge:"Visuel",color:C.accent,
intro:"MVC est le pattern architectural fondamental de Laravel. C'est la colonne vertébrale de toute application Laravel.",
sections:[
  {icon:"🏗️",h:"MVC — Modèle · Vue · Contrôleur",
   text:"MVC sépare l'application en <strong>3 couches distinctes</strong> avec des responsabilités précises :<br><br>• <strong>M — Modèle</strong> → données & logique métier (BDD)<br>• <strong>V — Vue</strong> → affichage HTML (templates Blade)<br>• <strong>C — Contrôleur</strong> → chef d'orchestre (reçoit & traite les requêtes)",
   visual:"mvc_diagram"},
  {icon:"🗄️",h:"M — Le Modèle",
   code:`// app/Models/Article.php
class Article extends Model {
    // Champs autorisés à être remplis (sécurité mass-assignment)
    protected $fillable = ['titre','contenu','user_id','statut'];

    // Relation : un Article appartient à un User
    public function auteur(){
        return $this->belongsTo(User::class);
    }

    // Relation : un Article a plusieurs Commentaires
    public function commentaires(){
        return $this->hasMany(Commentaire::class);
    }
}
// Utilisation : Article::with('auteur')->latest()->get()`},
  {icon:"🎨",h:"V — La Vue (Blade)",
   code:`{{-- resources/views/articles/index.blade.php --}}
{{-- La Vue reçoit des variables et les AFFICHE SEULEMENT --}}
{{-- Elle ne contient pas de logique métier ou de SQL --}}

@extends('layouts.app')          {{-- Hérite du layout --}}
@section('content')
<h1>Tous les articles</h1>

@forelse($articles as $article)
    <article>
        <h2>{{ $article->titre }}</h2>           {{-- Sécurisé --}}
        <p>Par {{ $article->auteur->name }}</p>
        <a href="{{ route('articles.show',$article) }}">Lire</a>
    </article>
@empty
    <p>Aucun article disponible.</p>
@endforelse

{{ $articles->links() }}          {{-- Pagination automatique --}}
@endsection`},
  {icon:"🎮",h:"C — Le Contrôleur",
   code:`// app/Http/Controllers/ArticleController.php
class ArticleController extends Controller {
    public function index(){
        // 1. Interroge le Modèle
        $articles = Article::with('auteur')->latest()->paginate(10);

        // 2. Passe les données à la Vue
        return view('articles.index', compact('articles'));
    }
}`},
  {icon:"🔄",h:"Flux complet d'une requête",
   steps:[
     "1. L'utilisateur tape /articles dans le navigateur (GET)",
     "2. public/index.php reçoit TOUTES les requêtes (Front Controller)",
     "3. routes/web.php analyse l'URL → ArticleController@index",
     "4. Le Contrôleur appelle Article::with('auteur')->paginate(10)",
     "5. Eloquent (Modèle) exécute : SELECT * FROM articles JOIN users...",
     "6. Les données reviennent au Contrôleur sous forme de Collection",
     "7. return view('articles.index', compact('articles'))",
     "8. Blade compile le template → HTML → retour au navigateur ✅",
   ]},
],
quiz:[
  {q:"Quelle couche MVC communique directement avec la base de données ?",opts:["La Vue","Le Contrôleur","Le Modèle","Le Router"],ans:2,exp:"Le Modèle (Eloquent) est la seule couche qui interagit avec la BD. Le Contrôleur l'appelle mais ne fait pas de requêtes SQL directement."},
  {q:"Où se trouvent les vues Blade dans un projet Laravel ?",opts:["app/Views/","public/views/","resources/views/","app/Http/Views/"],ans:2,exp:"Les vues Blade se trouvent dans resources/views/. Elles ont l'extension .blade.php"},
  {q:"Que signifie compact('articles') dans return view(..., compact('articles')) ?",opts:["Compresse les données","Crée le tableau ['articles' => $articles] automatiquement","Filtre les articles","Pagine les articles"],ans:1,exp:"compact('articles') est équivalent à ['articles' => $articles] — un raccourci PHP pour créer un tableau associatif depuis les variables locales."},
  {q:"Quel fichier est le point d'entrée unique de toutes les requêtes Laravel ?",opts:["app/Http/Kernel.php","routes/web.php","public/index.php","bootstrap/app.php"],ans:2,exp:"public/index.php est le Front Controller — toutes les requêtes HTTP y passent. C'est lui qui démarre le framework."},
]},

"1-5":{title:"Quiz — Introduction",badge:"Quiz",color:C.accent,isFullQuiz:true,
intro:"Quiz final du Module 1. Tu dois obtenir au moins 60% pour débloquer le Module 2.",
sections:[],
quiz:[
  {q:"Qu'est-ce qu'un framework PHP ?",opts:["Un nouveau langage de programmation","Une boîte à outils structurée pour développer plus rapidement","Un hébergeur web","Un gestionnaire de base de données"],ans:1,exp:"Un framework est une surcouche sur PHP qui fournit des outils prêts à l'emploi : routing, ORM, sécurité, templating..."},
  {q:"En quelle année Laravel a-t-il été créé ?",opts:["2005","2008","2011","2016"],ans:2,exp:"Taylor Otwell a créé Laravel en 2011 comme alternative plus élégante à CodeIgniter."},
  {q:"Quel est l'ORM officiel de Laravel ?",opts:["Doctrine","ActiveRecord","Eloquent","Propel"],ans:2,exp:"Eloquent est l'ORM de Laravel, basé sur le pattern Active Record."},
  {q:"Dans MVC, quelle couche gère l'affichage HTML ?",opts:["Modèle","Contrôleur","Vue","Router"],ans:2,exp:"La Vue gère uniquement l'affichage. Elle reçoit des données du Contrôleur et les affiche via Blade."},
  {q:"Quelle syntaxe Blade affiche une variable de façon sécurisée (escape HTML) ?",opts:["{{{ $var }}}","<?= $var ?>","{{ $var }}","{!! $var !!}"],ans:2,exp:"{{ $var }} échappe le HTML automatiquement. {!! $var !!} affiche du HTML brut (à éviter sauf cas spéciaux)."},
  {q:"Que génère Route::resource('articles', ArticleController::class) ?",opts:["1 route","3 routes","7 routes CRUD","Toutes les routes de l'application"],ans:2,exp:"Route::resource génère 7 routes : index, create, store, show, edit, update, destroy."},
]},

/* ══════════════ MODULE 2 ══════════════ */
"2-1":{title:"PHP, Composer & prérequis",badge:"Théorie",color:C.teal,
intro:"Avant d'installer Laravel, il faut s'assurer que l'environnement de développement est correctement préparé.",
sections:[
  {icon:"📋",h:"Prérequis pour Laravel 11",
   table:{headers:["Outil","Version min","Rôle","Vérification"],
     rows:[
       ["PHP","8.2+","Langage de base","php --version"],
       ["Composer","2.x","Gestionnaire de dépendances","composer --version"],
       ["Serveur web","Apache/Nginx","Exécuter PHP","- (XAMPP/Herd/Sail)"],
       ["MySQL","8.0+","Base de données","mysql --version"],
       ["Node.js","18+","Compiler CSS/JS (opt.)","node --version"],
     ]}},
  {icon:"📦",h:"Qu'est-ce que Composer ?",
   text:"Composer est le <strong>gestionnaire de dépendances PHP</strong>. Il déclare, télécharge et met à jour les bibliothèques dont ton projet a besoin.<br><br>Laravel = assemblage de ~30 bibliothèques gérées par Composer.",
   code:`# Installer Composer sur Windows → getcomposer.org (Composer-Setup.exe)

# Vérifier l'installation
composer --version
# Composer version 2.6.x

# Laravel lui-même est installé via Composer
composer create-project laravel/laravel mon-blog`},
  {icon:"🏭",h:"Environnements de développement",
   cards:[
     {icon:"🔧",title:"XAMPP / Laragon",desc:"Solution classique Windows — Apache + PHP + MySQL + Composer"},
     {icon:"🐳",title:"Laravel Sail",desc:"Environnement Docker officiel — tout configuré en 1 commande"},
     {icon:"🖥️",title:"Laravel Herd",desc:"Application desktop (macOS/Windows) — 1 clic pour tout avoir"},
     {icon:"💻",title:"PHP built-in",desc:"php artisan serve — serveur intégré pour le développement"},
   ]},
  {icon:"✅",h:"Extensions PHP requises",
   code:`# Vérifier les extensions PHP (la plupart activées par défaut)
php -m | grep -E "pdo_mysql|openssl|mbstring|fileinfo|xml|ctype|json"

# Dans php.ini (décommenter si nécessaire) :
extension=pdo_mysql
extension=openssl
extension=mbstring
extension=fileinfo
extension=xml`},
],
quiz:[
  {q:"Quelle version PHP minimum requiert Laravel 11 ?",opts:["7.4","8.0","8.1","8.2"],ans:3,exp:"Laravel 11 requiert PHP >= 8.2. Laravel 10 requiert PHP >= 8.1."},
  {q:"Quel est le rôle de Composer ?",opts:["Compiler le CSS","Gérer les dépendances PHP","Serveur de base de données","Créer des migrations"],ans:1,exp:"Composer est le gestionnaire de dépendances PHP. Il installe et met à jour les bibliothèques via composer.json."},
  {q:"Quelle commande vérifie la version de PHP installée ?",opts:["php -info","php --version","php -v","php check"],ans:1,exp:"php --version (ou php -v) affiche la version PHP installée. Utile pour vérifier la compatibilité avec Laravel."},
]},

"2-2":{title:"Créer un projet Laravel",badge:"Pratique",color:C.teal,
intro:"Deux méthodes officielles pour créer un projet Laravel. Nous allons les voir toutes les deux et lancer notre premier projet.",
sections:[
  {icon:"🚀",h:"Méthode 1 — L'installeur Laravel (recommandée)",
   code:`# Étape 1 : Installer l'installeur Laravel (une seule fois)
composer global require laravel/installer

# Étape 2 : Créer le projet
laravel new mon-blog

# → Choisir le starter kit : None (pour l'instant)
# → Choisir la base de données : mysql ou sqlite
# Laravel crée le dossier, installe les dépendances automatiquement !`},
  {icon:"📦",h:"Méthode 2 — Composer create-project",
   code:`# Directement avec Composer (sans installeur)
composer create-project laravel/laravel mon-blog

# Version spécifique
composer create-project laravel/laravel mon-blog "11.*"

# Aller dans le dossier
cd mon-blog`},
  {icon:"▶️",h:"Lancer le projet",
   code:`# 1. Générer la clé d'application (OBLIGATOIRE !)
php artisan key:generate
# ✅ Application key set successfully.

# 2. Lancer le serveur de développement
php artisan serve
# INFO  Server running on [http://127.0.0.1:8000].

# Ouvrir http://127.0.0.1:8000 → page d'accueil Laravel !

# En cas d'erreur sur Windows :
composer install --ignore-platform-reqs`},
  {icon:"🗄️",h:"Configurer la base de données",
   code:`# Éditer le fichier .env :
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mon_blog    ← créer cette BDD dans MySQL
DB_USERNAME=root
DB_PASSWORD=

# OU utiliser SQLite (plus simple pour débuter, pas de serveur MySQL)
DB_CONNECTION=sqlite
# Créer le fichier : touch database/database.sqlite

# Créer les tables
php artisan migrate
# ✅ users, sessions, password_reset_tokens... créées !`},
],
quiz:[
  {q:"Quelle commande lance le serveur de développement Laravel ?",opts:["php artisan start","php artisan run","php artisan serve","laravel serve"],ans:2,exp:"php artisan serve lance le serveur sur http://127.0.0.1:8000. Ctrl+C pour arrêter."},
  {q:"Pourquoi php artisan key:generate est-il obligatoire ?",opts:["Pour créer la BDD","Pour générer APP_KEY — clé de chiffrement des sessions et cookies","Pour installer les dépendances","Pour configurer le serveur"],ans:1,exp:"Sans APP_KEY, les sessions, cookies et données chiffrées ne sont pas sécurisés. Cette commande génère une clé aléatoire dans .env."},
  {q:"Quel fichier contient la configuration de l'environnement ?",opts:[".htaccess","config/app.php",".env","composer.json"],ans:2,exp:".env contient les variables sensibles : BDD, mail, clés API, APP_DEBUG. Il ne doit JAMAIS être commité sur Git !"},
]},

"2-3":{title:"Le fichier .env",badge:"Théorie",color:C.teal,
intro:"Le fichier .env est le cœur de la configuration Laravel. Il contient tous les paramètres qui varient selon l'environnement.",
sections:[
  {icon:"📄",h:"Structure du fichier .env",
   code:`# ─── APPLICATION ──────────────────────────────
APP_NAME="Mon Blog Laravel"
APP_ENV=local            # local | staging | production
APP_KEY=base64:xxx...    # php artisan key:generate
APP_DEBUG=true           # ⚠️ false en PRODUCTION !
APP_URL=http://localhost

# ─── BASE DE DONNÉES ───────────────────────────
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mon_blog
DB_USERNAME=root
DB_PASSWORD=

# ─── MAIL ──────────────────────────────────────
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=monmail@gmail.com
MAIL_PASSWORD=monMotDePasseApp
MAIL_FROM_ADDRESS=noreply@monblog.com

# ─── CACHE & SESSION ───────────────────────────
CACHE_STORE=database
SESSION_DRIVER=database
SESSION_LIFETIME=120      # minutes`},
  {icon:"⚠️",h:"Règles d'or du .env",
   steps:[
     "🔒 JAMAIS commiter .env sur Git (il est dans .gitignore par défaut)",
     "⚠️ APP_DEBUG=false en PRODUCTION (sinon les erreurs exposent le code)",
     "📋 Partager .env.example avec l'équipe (sans les valeurs sensibles)",
     "🔑 Chaque développeur a son propre .env local",
     "🚀 En production : configurer les variables d'environnement sur le serveur",
   ]},
  {icon:"🔑",h:"Accéder aux variables .env dans le code",
   code:`// ✅ Bonne pratique : utiliser config() (fonctionne avec le cache)
$appName = config('app.name');
$dbHost  = config('database.connections.mysql.host');

// ⚠️ env() fonctionne SAUF après php artisan config:cache
$debug = env('APP_DEBUG');
$dbName = env('DB_DATABASE', 'default_value'); // avec valeur par défaut

// Les fichiers config/ lisent le .env et servent de pont :
// config/app.php → 'debug' => env('APP_DEBUG', false)
// config/database.php → 'host' => env('DB_HOST', '127.0.0.1')`},
],
quiz:[
  {q:"Pourquoi .env est-il dans .gitignore ?",opts:["Il est trop volumineux","Il contient des mots de passe et secrets qui ne doivent pas être publics","Laravel le régénère automatiquement","Il est en lecture seule"],ans:1,exp:".env contient des credentials BDD, clés API, APP_KEY — des informations sensibles qui ne doivent JAMAIS être exposées dans un dépôt Git public."},
  {q:"Quelle valeur doit avoir APP_DEBUG en production ?",opts:["true","false","null","1"],ans:1,exp:"APP_DEBUG=false en production ! En mode debug, les erreurs affichent des informations sensibles : chemins, variables, config — une faille de sécurité."},
  {q:"Quelle fonction utiliser pour accéder aux variables dans le code PHP ?",opts:["env('APP_NAME')","getenv('APP_NAME')","config('app.name')","setting('app.name')"],ans:2,exp:"config('app.name') est préférable car elle fonctionne avec le cache config (php artisan config:cache). env() ne fonctionne plus après la mise en cache."},
]},

"2-4":{title:"Architecture des dossiers",badge:"Visuel",color:C.teal,
intro:"Chaque dossier d'un projet Laravel a un rôle précis. Comprendre cette structure est essentiel pour savoir où mettre son code.",
sections:[
  {icon:"📁",h:"Structure complète d'un projet Laravel",visual:"folder_structure"},
  {icon:"🎯",h:"Les dossiers essentiels",
   table:{headers:["Dossier/Fichier","Rôle","Exemples de fichiers"],
     rows:[
       ["app/Models/","Modèles Eloquent","Article.php, User.php, Tag.php"],
       ["app/Http/Controllers/","Contrôleurs","ArticleController.php"],
       ["app/Http/Middleware/","Middleware","Authenticate.php, CheckAdmin.php"],
       ["app/Http/Requests/","Form Requests (validation)","StoreArticleRequest.php"],
       ["resources/views/","Vues Blade (.blade.php)","articles/index.blade.php"],
       ["routes/web.php","Routes web","Route::resource(...)"],
       ["routes/api.php","Routes API REST","Route::apiResource(...)"],
       ["database/migrations/","Migrations BD","create_articles_table.php"],
       ["database/seeders/","Données de test","ArticleSeeder.php"],
       ["public/","Seul dossier accessible par le web","index.php, images/"],
       [".env","Configuration environnement (privé)","DB_*, APP_*, MAIL_*"],
       ["composer.json","Dépendances PHP","laravel/framework, sanctum..."],
     ]}},
  {icon:"⚠️",h:"Le dossier public — point CRUCIAL",
   text:"<strong>public/</strong> est le SEUL dossier exposé au serveur web (document root). Tous les autres dossiers sont privés et inaccessibles directement depuis le navigateur.",
   code:`# ✅ Configuration serveur CORRECTE
DocumentRoot "/var/www/mon-blog/public"   # Apache

# ❌ DANGEREUX — expose tout le code source !
DocumentRoot "/var/www/mon-blog"

# Le fichier public/index.php est le Front Controller
# Il reçoit TOUTES les requêtes et démarre le framework

# Pour les fichiers uploadés par les utilisateurs :
php artisan storage:link
# → Crée un lien : public/storage → storage/app/public
# → Accessible via : http://monsite.com/storage/photo.jpg`},
],
quiz:[
  {q:"Où se trouvent les modèles Eloquent dans Laravel ?",opts:["app/Database/","database/models/","app/Models/","resources/models/"],ans:2,exp:"Les modèles se trouvent dans app/Models/. Par convention : un fichier par modèle, ex: app/Models/Article.php"},
  {q:"Quel dossier est le document root (seul exposé au web) ?",opts:["/app","/resources","/public","/storage"],ans:2,exp:"public/ est le seul dossier accessible depuis le navigateur. C'est là que pointe la configuration du serveur web."},
  {q:"Quelle commande rend les fichiers uploadés accessibles depuis le web ?",opts:["php artisan files:link","php artisan public:storage","php artisan storage:link","php artisan link:public"],ans:2,exp:"php artisan storage:link crée public/storage → storage/app/public. Les images sont alors accessibles via /storage/photo.jpg"},
]},

"2-5":{title:"Artisan CLI — toutes les commandes",badge:"Pratique",color:C.teal,
intro:"Artisan est l'interface en ligne de commande de Laravel. C'est ton outil de travail quotidien — il automatise la génération de code et la gestion de l'application.",
sections:[
  {icon:"🛠️",h:"Commandes make: — génération de code",
   code:`# ⚡ La plus puissante : modèle + migration + controller resource en 1 !
php artisan make:model Article -mrc

# Individuellement :
php artisan make:model Article
php artisan make:controller ArticleController --resource
php artisan make:migration create_articles_table
php artisan make:migration add_statut_to_articles_table
php artisan make:middleware CheckAdmin
php artisan make:request StoreArticleRequest
php artisan make:seeder ArticleSeeder
php artisan make:factory ArticleFactory
php artisan make:policy ArticlePolicy --model=Article
php artisan make:event ArticlePublished
php artisan make:job ProcessPodcast`},
  {icon:"🗄️",h:"Commandes de base de données",
   code:`php artisan migrate                   # Exécuter les migrations en attente
php artisan migrate:rollback             # Annuler la DERNIÈRE migration
php artisan migrate:rollback --step=3   # Annuler les 3 dernières
php artisan migrate:reset               # Annuler TOUTES les migrations
php artisan migrate:refresh             # Reset + remigrer
php artisan migrate:fresh               # Drop all + remigrer (⚠️ efface tout)
php artisan migrate:fresh --seed        # + lancer les seeders
php artisan db:seed                     # Lancer DatabaseSeeder
php artisan db:seed --class=ArticleSeeder  # Seeder spécifique
php artisan migrate:status              # Voir statut des migrations`},
  {icon:"⚙️",h:"Commandes utilitaires",
   code:`php artisan serve                    # Serveur de dev :8000
php artisan serve --port=8080           # Port personnalisé
php artisan key:generate                # Générer APP_KEY
php artisan route:list                  # Lister toutes les routes
php artisan route:list --name=articles  # Filtrer par nom
php artisan config:cache                # Mettre config en cache
php artisan config:clear                # Vider cache config
php artisan optimize:clear              # Vider TOUS les caches
php artisan storage:link                # Lien symbolique storage
php artisan tinker                      # Console PHP interactive !
php artisan down                        # Mode maintenance
php artisan up                          # Remettre en ligne`},
  {icon:"🔍",h:"Tinker — tester Eloquent en direct",
   code:`# Lancer la console interactive
php artisan tinker

# Dans Tinker (tester sans interface web) :
>>> Article::count()
=> 42

>>> Article::where('statut','publié')->latest()->first()
=> App\Models\Article {#123 ...}

>>> User::factory()->create()
=> App\Models\User {#456 name: "John Doe" ...}

>>> Article::create(['titre'=>'Test','contenu'=>'...','user_id'=>1])
=> App\Models\Article {#789 titre: "Test" ...}

# Ctrl+D ou exit pour quitter`},
],
quiz:[
  {q:"Quelle commande génère modèle + migration + controller resource en une fois ?",opts:["php artisan make:all Article","php artisan make:model Article -mrc","php artisan scaffold Article","php artisan generate:full Article"],ans:1,exp:"php artisan make:model Article -mrc : -m = migration, -r = resource controller. 3 fichiers en 1 commande !"},
  {q:"Que fait php artisan migrate:fresh --seed ?",opts:["Crée une nouvelle BDD vide","Drop toutes les tables, les recrée et lance les seeders","Exécute seulement les seeders","Importe un fichier SQL"],ans:1,exp:"fresh = drop all + migrate (plus propre que refresh). --seed lance DatabaseSeeder automatiquement pour peupler la BDD."},
  {q:"Quelle commande affiche toutes les routes avec leurs détails ?",opts:["php artisan show:routes","php artisan list:routes","php artisan route:list","php artisan routes:all"],ans:2,exp:"php artisan route:list affiche méthode HTTP, URI, nom, action du contrôleur et middleware de chaque route."},
]},

"2-6":{title:"Quiz — Installation",badge:"Quiz",color:C.teal,isFullQuiz:true,
intro:"Quiz final du Module Installation. Valide tes connaissances avant de passer au Routing.",
sections:[],
quiz:[
  {q:"Quelle version PHP minimum requiert Laravel 11 ?",opts:["7.4","8.0","8.1","8.2"],ans:3,exp:"Laravel 11 requiert PHP >= 8.2."},
  {q:"Quelle commande lance le serveur de développement Laravel ?",opts:["php artisan start","php artisan serve","composer serve","laravel serve"],ans:1,exp:"php artisan serve lance le serveur sur http://127.0.0.1:8000."},
  {q:"Pourquoi .env ne doit jamais être commité sur Git ?",opts:["Il est trop gros","Il contient des secrets (mots de passe, clés API)","Laravel le régénère automatiquement","Il est en lecture seule"],ans:1,exp:".env contient des informations sensibles : mots de passe BDD, clés API, APP_KEY."},
  {q:"Quel dossier est le seul accessible par le serveur web ?",opts:["/app","/resources","/public","/storage"],ans:2,exp:"public/ est le document root. Il contient index.php (Front Controller)."},
  {q:"Que fait php artisan make:model Article -mrc ?",opts:["Crée seulement le modèle","Crée le modèle + migration + resource controller","Migre et crée les routes","Crée un CRUD complet"],ans:1,exp:"-m = migration, -r = resource controller. 3 fichiers utiles en 1 commande."},
  {q:"Quelle commande vide tous les caches Laravel en une seule fois ?",opts:["php artisan cache:clear","php artisan clear:all","php artisan optimize:clear","php artisan flush:all"],ans:2,exp:"php artisan optimize:clear vide les caches config, routes, vues et application."},
]},

/* ══════════════ MODULE 3 ══════════════ */
"3-1":{title:"Routes GET POST PUT DELETE",badge:"Pratique",color:C.purple,
intro:"Les routes font le lien entre une URL HTTP et le code à exécuter. Toutes les routes se définissent dans routes/web.php.",
sections:[
  {icon:"🌐",h:"Les 4 méthodes HTTP et leurs rôles",
   table:{headers:["Méthode","Action CRUD","URL","Contrôleur"],
     rows:[
       ["GET","Read — Lire","/articles","index() ou show()"],
       ["POST","Create — Créer","/articles","store()"],
       ["PUT/PATCH","Update — Modifier","/articles/{id}","update()"],
       ["DELETE","Delete — Supprimer","/articles/{id}","destroy()"],
     ]}},
  {icon:"✏️",h:"Définir les routes",
   code:`<?php
// routes/web.php
use App\\Http\\Controllers\\ArticleController;

// Route simple → closure (anonyme)
Route::get('/', function(){ return view('welcome'); });
Route::get('/hello', fn() => 'Bonjour depuis Laravel !');

// Routes → Contrôleur (recommandé ✅)
Route::get('/articles', [ArticleController::class, 'index']);
Route::get('/articles/create', [ArticleController::class, 'create']);
Route::post('/articles', [ArticleController::class, 'store']);
Route::get('/articles/{id}', [ArticleController::class, 'show']);
Route::get('/articles/{id}/edit', [ArticleController::class, 'edit']);
Route::put('/articles/{id}', [ArticleController::class, 'update']);
Route::delete('/articles/{id}', [ArticleController::class, 'destroy']);

// ⚡ Tout ça en UNE SEULE ligne !
Route::resource('articles', ArticleController::class);`},
  {icon:"🔧",h:"Paramètres de route",
   code:`// Paramètre obligatoire
Route::get('/articles/{id}', fn($id) => "Article #$id");

// Paramètre optionnel avec valeur par défaut
Route::get('/search/{terme?}', fn($terme = 'laravel') => "Recherche : $terme");

// Contrainte regex → {id} doit être un entier
Route::get('/articles/{id}', [ArticleController::class,'show'])
     ->where('id','[0-9]+');

// Contrainte → {slug} lettres minuscules, chiffres, tirets
Route::get('/blog/{slug}', [ArticleController::class,'showBySlug'])
     ->where('slug','[a-z0-9-]+');`},
  {icon:"🏷️",h:"Routes nommées — bonne pratique absolue",
   code:`// Nommer avec ->name()
Route::get('/articles', [ArticleController::class,'index'])->name('articles.index');
Route::get('/articles/{article}', [ArticleController::class,'show'])->name('articles.show');

// ✅ Utiliser dans le Contrôleur
return redirect()->route('articles.index');
return redirect()->route('articles.show', ['article' => $article->id]);

// ✅ Utiliser dans Blade → JAMAIS coder l'URL en dur
<a href="{{ route('articles.index') }}">Tous les articles</a>
<a href="{{ route('articles.show', $article) }}">Lire</a>

// Vérifier la route active dans Blade
@if(request()->routeIs('articles.*'))
    <span class="active">Articles</span>
@endif`},
  {icon:"📁",h:"Groupes de routes",
   code:`// Grouper par middleware (auth, admin, etc.)
Route::middleware('auth')->group(function(){
    Route::get('/dashboard', [DashController::class,'index'])->name('dashboard');
    Route::resource('articles', ArticleController::class);
});

// Grouper par préfixe URL
Route::prefix('admin')->name('admin.')->group(function(){
    Route::get('/users', [AdminController::class,'users'])->name('users');
    Route::get('/stats', [AdminController::class,'stats'])->name('stats');
});
// → /admin/users (nom : admin.users), /admin/stats (nom : admin.stats)

// Combiner préfixe + middleware + nom
Route::prefix('admin')->middleware(['auth','admin'])->name('admin.')->group(function(){
    Route::resource('produits', ProduitController::class);
});`},
],
quiz:[
  {q:"Quelle méthode HTTP est utilisée pour CRÉER une ressource ?",opts:["GET","PUT","POST","DELETE"],ans:2,exp:"POST crée. GET lit, PUT/PATCH modifie, DELETE supprime."},
  {q:"Combien de routes génère Route::resource() ?",opts:["3","5","7","10"],ans:2,exp:"7 routes : index, create, store, show, edit, update, destroy."},
  {q:"Comment nommer une route ?",opts:["->named('nom')","->alias('nom')","->name('nom')","Route::name('nom')"],ans:2,exp:"->name('articles.index') pour nommer, route('articles.index') pour générer l'URL."},
  {q:"Comment appliquer un middleware à un groupe de routes ?",opts:["Route::auth()->group()","Route::middleware('auth')->group(fn()=>{})","Route::protected()->group()","Route::guard()->group()"],ans:1,exp:"Route::middleware('auth')->group(function(){...}) applique le middleware à toutes les routes du groupe."},
]},

"3-2":{title:"Route::resource — 7 routes en 1",badge:"Pratique",color:C.purple,
intro:"Route::resource est l'une des fonctionnalités les plus puissantes de Laravel. Elle génère automatiquement les 7 routes CRUD standard en une seule ligne.",
sections:[
  {icon:"⚡",h:"Les 7 routes générées",
   table:{headers:["Méthode","URI","Action","Nom de route"],
     rows:[
       ["GET","/articles","index()","articles.index"],
       ["GET","/articles/create","create()","articles.create"],
       ["POST","/articles","store()","articles.store"],
       ["GET","/articles/{article}","show()","articles.show"],
       ["GET","/articles/{article}/edit","edit()","articles.edit"],
       ["PUT/PATCH","/articles/{article}","update()","articles.update"],
       ["DELETE","/articles/{article}","destroy()","articles.destroy"],
     ]}},
  {icon:"✏️",h:"Utilisation et variantes",
   code:`// Toutes les 7 routes
Route::resource('articles', ArticleController::class);

// Seulement certaines routes
Route::resource('articles', ArticleController::class)
     ->only(['index','show']);

// Toutes SAUF certaines
Route::resource('articles', ArticleController::class)
     ->except(['create','edit','destroy']);

// Avec middleware
Route::resource('articles', ArticleController::class)
     ->middleware('auth');

// Voir les routes générées :
php artisan route:list --name=articles`},
  {icon:"🌐",h:"apiResource — pour les APIs REST",
   code:`// Route::apiResource exclut create() et edit()
// (pas besoin de formulaires pour une API)
Route::apiResource('articles', ArticleController::class);

// Génère 5 routes (pas create ni edit) :
// GET    /api/articles              → index()
// POST   /api/articles              → store()
// GET    /api/articles/{article}    → show()
// PUT    /api/articles/{article}    → update()
// DELETE /api/articles/{article}    → destroy()

// Plusieurs resources en une ligne
Route::resources([
    'articles' => ArticleController::class,
    'categories' => CategorieController::class,
]);`},
  {icon:"💡",h:"Utiliser les noms de routes générés",
   code:`// Dans le Contrôleur
return redirect()->route('articles.index');
return redirect()->route('articles.show', $article);

// Dans Blade
<a href="{{ route('articles.index') }}">Liste</a>
<a href="{{ route('articles.show', $article) }}">Voir</a>
<a href="{{ route('articles.edit', $article) }}">Modifier</a>

<form method="POST" action="{{ route('articles.destroy', $article) }}">
    @csrf
    @method('DELETE')
    <button type="submit">Supprimer</button>
</form>

// Route::resource avec Modèle = Route Model Binding automatique !`},
],
quiz:[
  {q:"Quelle méthode du contrôleur AFFICHE LE FORMULAIRE de création ?",opts:["index()","store()","create()","new()"],ans:2,exp:"create() affiche le formulaire vide. store() traite les données envoyées par ce formulaire et les enregistre."},
  {q:"Route::apiResource est différent de Route::resource car il :",opts:["Génère des routes JSON","Exclut les routes create et edit (formulaires HTML inutiles en API)","Génère 10 routes","Ajoute l'auth automatiquement"],ans:1,exp:"Une API REST ne sert pas de formulaires HTML. apiResource supprime create() et edit() pour ne garder que les 5 routes de données."},
  {q:"Comment générer l'URL d'un article depuis son ID dans Blade ?",opts:["url('/articles/'.$article->id)","link_to_route('articles.show',$article)","route('articles.show',$article)","href('articles.show',$article)"],ans:2,exp:"route('articles.show', $article) génère l'URL complète. Laravel utilise automatiquement $article->id ou la route key définie."},
]},

"3-3":{title:"Paramètres & contraintes",badge:"Pratique",color:C.purple,
intro:"Les paramètres de route permettent de capturer des valeurs dans l'URL. Les contraintes assurent que ces valeurs sont valides avant même d'atteindre le contrôleur.",
sections:[
  {icon:"🔧",h:"Types de paramètres",
   code:`// Paramètre OBLIGATOIRE — entre accolades
Route::get('/articles/{id}', function($id){ return "Article #$id"; });
Route::get('/users/{userId}/posts/{postId}', fn($userId,$postId) => "$userId/$postId");

// Paramètre OPTIONNEL — avec point d'interrogation
Route::get('/search/{terme?}', function($terme = 'laravel'){
    return Article::where('titre','like',"%$terme%")->get();
});

// Accéder aux paramètres dans le Contrôleur
Route::get('/articles/{id}', [ArticleController::class,'show']);
// Dans show(Request $request, $id) : $id contient la valeur`},
  {icon:"✅",h:"Contraintes — valider les paramètres",
   code:`// Regex directe
Route::get('/articles/{id}', [ArticleController::class,'show'])
     ->where('id','[0-9]+');

// Helpers de contrainte (Laravel 8+)
Route::get('/articles/{id}', [ArticleController::class,'show'])
     ->whereNumber('id');

Route::get('/articles/{slug}', [ArticleController::class,'showBySlug'])
     ->whereAlphaNumeric('slug');

Route::get('/categories/{name}', [CatController::class,'show'])
     ->whereAlpha('name');

// Plusieurs contraintes
Route::get('/users/{userId}/posts/{postId}', fn($u,$p) => "$u/$p")
     ->where(['userId'=>'[0-9]+', 'postId'=>'[0-9]+']);

// Contrainte globale (dans RouteServiceProvider ou bootstrap)
Route::pattern('id','[0-9]+'); // S'applique à tous les {id}`},
  {icon:"🎯",h:"Route Model Binding — la vraie magie",
   code:`// SANS Route Model Binding ❌ (verbeux)
public function show($id){
    $article = Article::findOrFail($id); // Lance 404 si absent
    return view('articles.show', compact('article'));
}

// AVEC Route Model Binding ✅ (élégant)
public function show(Article $article){
    // Laravel trouve automatiquement l'Article par son ID !
    // + 404 automatique si introuvable
    return view('articles.show', compact('article'));
}
// Le paramètre {article} de la route → objet Article injecté !

// Personnaliser la clé (chercher par slug au lieu de l'id)
// Dans app/Models/Article.php :
public function getRouteKeyName(){ return 'slug'; }
// Route: /articles/{article} → cherche par slug`},
],
quiz:[
  {q:"Quelle syntaxe rend un paramètre de route optionnel ?",opts:["{id?}","[id]","id?","{id}?"],ans:0,exp:"{id?} rend le paramètre optionnel. On lui donne une valeur par défaut dans la fonction : function($id = null)."},
  {q:"Que fait ->whereNumber('id') ?",opts:["Vérifie que id est dans la BDD","Contraint {id} à être uniquement des chiffres","Convertit id en entier","Génère 404 si id est négatif"],ans:1,exp:"->whereNumber('id') est un helper de contrainte qui équivaut à ->where('id','[0-9]+')."},
  {q:"Avec Route Model Binding, que se passe-t-il si l'article n'existe pas ?",opts:["L'erreur 500","Une exception non gérée","404 automatiquement","Null est retourné"],ans:2,exp:"Route Model Binding génère automatiquement une réponse 404 si l'enregistrement n'existe pas. Pratique et sécurisé !"},
]},

"3-4":{title:"Routes nommées & groupes",badge:"Théorie",color:C.purple,
intro:"Les routes nommées et les groupes sont essentiels pour organiser et maintenir une application Laravel de taille réelle.",
sections:[
  {icon:"🏷️",h:"Routes nommées — pourquoi ?",
   text:"Nommer les routes te permet de générer des URLs sans les coder en dur. Si une URL change (/articles → /blog), il suffit de changer la route — pas les 50 endroits dans le code.",
   code:`// Définir
Route::get('/articles', [ArticleController::class,'index'])->name('articles.index');
Route::get('/tableau-de-bord', [DashController::class,'index'])->name('dashboard');

// Utiliser dans le Contrôleur
return redirect()->route('dashboard');
return redirect()->route('articles.show', $article);
return redirect()->route('articles.show', ['article' => 1]);

// Utiliser dans Blade
<a href="{{ route('articles.index') }}">Articles</a>
<a href="{{ route('articles.show', $article) }}">Lire</a>

// Vérifier la route courante
if(request()->routeIs('articles.*')) { ... }     // PHP
@if(request()->routeIs('dashboard')) { ... }     // Blade`},
  {icon:"📁",h:"Groupes de routes",
   code:`// Groupe par MIDDLEWARE
Route::middleware('auth')->group(function(){
    Route::get('/dashboard', fn() => view('dashboard'));
    Route::resource('articles', ArticleController::class);
});

// Groupe par PRÉFIXE d'URL
Route::prefix('admin')->group(function(){
    Route::get('/dashboard', [AdminController::class,'dashboard']);
    Route::get('/users', [AdminController::class,'users']);
});
// → /admin/dashboard, /admin/users

// Groupe par PRÉFIXE de NOM
Route::name('admin.')->group(function(){
    Route::get('/admin', [AdminController::class,'index'])->name('index');
    // nom : admin.index
});

// Tout combiner (préfixe + middleware + nom)
Route::prefix('admin')
     ->middleware(['auth','isAdmin'])
     ->name('admin.')
     ->group(function(){
         Route::get('/', [AdminController::class,'dashboard'])->name('dashboard');
         Route::resource('users', UserController::class);
         // noms : admin.dashboard, admin.users.index, etc.
     });`},
  {icon:"🔀",h:"Routes de redirection & vue directe",
   code:`// Rediriger une URL vers une autre
Route::redirect('/ancienne-url', '/nouvelle-url');
Route::redirect('/ancienne-url', '/nouvelle-url', 301); // Permanent

// Retourner une vue sans Contrôleur (pages statiques)
Route::view('/a-propos', 'pages.about');
Route::view('/contact', 'pages.contact', ['titre' => 'Contactez-nous']);

// Route de fallback (404 personnalisée)
Route::fallback(function(){
    return view('errors.404');
});`},
],
quiz:[
  {q:"Quel est l'avantage principal des routes nommées ?",opts:["Elles sont plus rapides","Elles permettent de changer l'URL sans modifier le reste du code","Elles sont automatiquement cachées","Elles génèrent moins de requêtes"],ans:1,exp:"Si l'URL /articles devient /blog, il suffit de changer la route. Tous les route('articles.index') continuent de fonctionner."},
  {q:"Comment appliquer le middleware 'auth' et le préfixe 'admin' à un groupe ?",opts:["Route::auth_prefix('admin')","Route::prefix('admin')->middleware('auth')->group(fn()=>{})","Route::group(['prefix'=>'admin','middleware'=>'auth'], fn()=>{})","Les deux dernières sont correctes"],ans:3,exp:"Route::prefix('admin')->middleware('auth')->group() et Route::group(['prefix'=>...,'middleware'=>...],fn()=>{}) sont équivalents."},
  {q:"Que fait Route::view('/about', 'pages.about') ?",opts:["Crée une vue Blade","Retourne la vue Blade sans passer par un Contrôleur","Redirige vers /about","Génère une route nommée"],ans:1,exp:"Route::view() retourne directement une vue sans Contrôleur — parfait pour les pages statiques simples (À propos, Contact...)."},
]},

"3-5":{title:"Challenge — Routing complet",badge:"Challenge",color:C.purple,
intro:"Mets en pratique tout ce que tu as appris sur le Routing avec ce challenge complet.",
sections:[],isFullQuiz:false,
challenge:{
  title:"🎯 Challenge — Boutique en ligne",
  desc:"Crée le fichier routes/web.php pour une boutique en ligne. Exigences :\n\n• Les visiteurs peuvent voir la liste et le détail des produits\n• Les utilisateurs connectés peuvent ajouter des produits au panier\n• Seuls les admins (middleware 'admin') peuvent créer/modifier/supprimer des produits\n• Les routes admin doivent avoir le préfixe /admin et le préfixe de nom admin.\n• Une page statique /about doit exister\n• Le slug des produits ne doit contenir que des lettres, chiffres et tirets",
  hint:"Combine Route::resource avec ->only() et ->except(), et utilise des groupes imbriqués.",
  solution:`<?php
// routes/web.php — Solution complète ✅

use App\\Http\\Controllers\\ProduitController;
use App\\Http\\Controllers\\PanierController;
use App\\Http\\Controllers\\Admin\\ProduitAdminController;

// ─── ROUTES PUBLIQUES ─────────────────────────────────
Route::get('/', fn() => view('welcome'))->name('home');

// Page statique sans contrôleur
Route::view('/about', 'pages.about')->name('about');

// Produits — lecture seule (publique)
Route::get('/produits', [ProduitController::class,'index'])->name('produits.index');
Route::get('/produits/{produit:slug}', [ProduitController::class,'show'])
     ->name('produits.show')
     ->where('produit','[a-z0-9-]+');

// ─── ROUTES UTILISATEUR CONNECTÉ ─────────────────────
Route::middleware('auth')->group(function(){
    // Panier
    Route::get('/panier', [PanierController::class,'index'])->name('panier.index');
    Route::post('/panier/{produit}', [PanierController::class,'ajouter'])->name('panier.ajouter');
    Route::delete('/panier/{produit}', [PanierController::class,'retirer'])->name('panier.retirer');
});

// ─── ROUTES ADMIN ─────────────────────────────────────
Route::middleware(['auth','admin'])
     ->prefix('admin')
     ->name('admin.')
     ->group(function(){
         // Dashboard
         Route::get('/', fn() => view('admin.dashboard'))->name('dashboard');

         // CRUD complet des produits (create, store, edit, update, destroy)
         Route::resource('produits', ProduitAdminController::class)
              ->except(['index','show']); // index/show sont publics
     });

// ─── FALLBACK 404 PERSONNALISÉE ───────────────────────
Route::fallback(fn() => response()->view('errors.404', [], 404));`
},
quiz:[
  {q:"Comment créer une route pour {slug} avec seulement des lettres minuscules et tirets ?",opts:["->where('slug','[A-Z]')","->where('slug','[a-z-]+')","->whereAlpha('slug')","->constraint('slug','letters')"],ans:1,exp:"->where('slug','[a-z-]+') autorise lettres minuscules et tirets. On peut aussi utiliser ->whereAlphaNumeric() pour inclure les chiffres."},
  {q:"Quelle est la différence entre ->only() et ->except() sur Route::resource() ?",opts:["only = inclure seulement, except = exclure seulement","only = exclure, except = inclure","Aucune différence","only filtre les méthodes, except filtre les URLs"],ans:0,exp:"->only(['index','show']) génère seulement index et show. ->except(['create','edit']) génère toutes SAUF create et edit."},
]},

"3-6":{title:"Quiz — Routing",badge:"Quiz",color:C.purple,isFullQuiz:true,
intro:"Quiz final du Module Routing.",sections:[],
quiz:[
  {q:"Où définit-on les routes web dans Laravel ?",opts:["app/routes.php","config/routes.php","routes/web.php","app/Http/routes.php"],ans:2,exp:"routes/web.php pour les routes web avec sessions/cookies. routes/api.php pour les APIs REST."},
  {q:"Quelle est la différence entre PUT et PATCH ?",opts:["Aucune","PUT remplace toute la ressource, PATCH modifie partiellement","PATCH supprime, PUT modifie","PUT crée, PATCH modifie"],ans:1,exp:"PUT remplace l'intégralité de la ressource, PATCH en modifie seulement une partie. Laravel les traite souvent de façon identique."},
  {q:"Comment protéger un groupe de routes pour les utilisateurs connectés ?",opts:["Route::auth()->group()","Route::middleware('auth')->group(fn()=>{})","Route::protected()->group()","Route::secure()->group()"],ans:1,exp:"Route::middleware('auth')->group(function(){...}) applique le middleware d'authentification à toutes les routes du groupe."},
  {q:"Quelle commande liste toutes les routes avec leurs détails ?",opts:["php artisan list:routes","php artisan route:list","php artisan routes:show","php artisan show:routes"],ans:1,exp:"php artisan route:list affiche méthode, URI, nom, action et middleware de chaque route."},
  {q:"Comment générer l'URL d'une route nommée dans Blade ?",opts:["url('articles.index')","link('articles.index')","route('articles.index')","href('articles.index')"],ans:2,exp:"route('articles.index') génère l'URL complète depuis le nom de la route."},
  {q:"Que fait Route::resource avec ->only(['index','show']) ?",opts:["Génère les 7 routes","Génère uniquement index et show","Supprime index et show","Renomme les routes"],ans:1,exp:"->only(['index','show']) limite la génération aux seules routes spécifiées."},
]},
};

// ─── EXAM QUESTIONS ───────────────────────────────────────────────────────────
const EXAM = [
  {q:"Quelle commande crée un contrôleur avec toutes les méthodes CRUD ?",opts:["php artisan make:controller ArticleController","php artisan make:controller ArticleController --resource","php artisan make:crud ArticleController","php artisan controller:resource Article"],ans:1,exp:"--resource génère automatiquement les 7 méthodes : index, create, store, show, edit, update, destroy."},
  {q:"Quelle syntaxe Blade affiche une variable en échappant le HTML (sécurisé) ?",opts:["{{{ $var }}}","<?= $var ?>","{{ $var }}","{!! $var !!}"],ans:2,exp:"{{ $var }} échappe le HTML automatiquement. {!! $var !!} est pour le HTML brut (dangereux)."},
  {q:"Combien de routes génère Route::resource('articles', ArticleController::class) ?",opts:["3","5","7","9"],ans:2,exp:"7 routes : GET index, GET create, POST store, GET show, GET edit, PUT update, DELETE destroy."},
  {q:"Comment récupérer les 10 derniers articles avec leurs auteurs (Eager Loading) ?",opts:["Article::get()->take(10)","Article::latest()->take(10)->get()","Article::with('auteur')->latest()->paginate(10)","Article::join('users')->get()->limit(10)"],ans:2,exp:"with('auteur') = Eager Loading (2 requêtes SQL), latest() = ORDER BY, paginate(10) = LIMIT avec pagination."},
  {q:"Que fait $table->foreignId('user_id')->constrained()->onDelete('cascade') ?",opts:["Crée une colonne nullable","Crée une FK vers users.id avec suppression en cascade","Ajoute un index","Crée une relation Eloquent"],ans:1,exp:"foreignId = FK, constrained() = lie à users.id, onDelete('cascade') = supprime les enfants si le parent est supprimé."},
  {q:"Quelle relation Eloquent nécessite une table pivot ?",opts:["hasOne","hasMany","belongsTo","belongsToMany"],ans:3,exp:"belongsToMany (many-to-many) nécessite une table pivot (ex: article_tag) avec les deux foreign keys."},
  {q:"Comment valider un email unique sauf pour l'utilisateur actuel ?",opts:["'email'=>'unique:users'","'email'=>'unique:users,email,NULL'","'email'=>'unique:users,email,'.$user->id","'email'=>'unique:users,email,ignore'"],ans:2,exp:"unique:users,email,{$user->id} ignore l'ID de l'utilisateur actuel lors de la vérification."},
  {q:"Que fait php artisan migrate:fresh --seed ?",opts:["Exécute les migrations en attente","Drop toutes les tables, les recrée et lance les seeders","Annule la dernière migration","Importe un fichier SQL"],ans:1,exp:"fresh = drop all + migrate. --seed lance DatabaseSeeder automatiquement."},
  {q:"Qu'est-ce que le Route Model Binding ?",opts:["Génère les routes automatiquement","Injecte automatiquement l'objet Eloquent depuis l'URL","Valide les paramètres","Met les routes en cache"],ans:1,exp:"show(Article $article) → Laravel trouve automatiquement l'article par son ID, avec 404 si introuvable."},
  {q:"Quel est le but de ->with('success','msg') après redirect() ?",opts:["Charger les relations","Envoyer des données à la vue directement","Stocker un message flash en session","Passer des paramètres à la route"],ans:2,exp:"->with() stocke un message Flash en session, disponible pour la prochaine requête via session('success') dans Blade."},
];

// ─── CHEAT SHEET DATA ─────────────────────────────────────────────────────────
const SHEETS = [
  {title:"🛠️ Artisan",color:C.accent,code:`php artisan serve                    # Serveur :8000
php artisan key:generate             # Générer APP_KEY
php artisan optimize:clear           # Vider tous les caches
php artisan make:model Article -mrc  # Modèle+Migration+Controller
php artisan make:middleware CheckAdmin
php artisan make:request StoreArticleRequest
php artisan migrate                  # Exécuter migrations
php artisan migrate:fresh --seed     # Reset + migrations + seeders
php artisan migrate:rollback         # Annuler dernière migration
php artisan route:list               # Voir toutes les routes
php artisan storage:link             # Lien symbolique storage
php artisan tinker                   # Console PHP interactive`},
  {title:"🛣️ Routing",color:C.purple,code:`Route::get('/url', [Controller::class, 'method'])->name('nom');
Route::post('/url', [Controller::class, 'store']);
Route::put('/url/{id}', [Controller::class, 'update']);
Route::delete('/url/{id}', [Controller::class, 'destroy']);
Route::resource('articles', ArticleController::class);
Route::apiResource('articles', ArticleController::class);
Route::resource('articles', ArticleController::class)->only(['index','show']);
Route::get('/articles/{id}')->where('id','[0-9]+');
Route::middleware('auth')->prefix('admin')->name('admin.')->group(fn()=>{
    Route::resource('produits', ProduitController::class);
});`},
  {title:"⚡ Eloquent",color:C.green,code:`Article::all()                     // SELECT *
Article::find(1)                   // WHERE id=1
Article::findOrFail(1)             // 404 si absent
Article::where('statut','publié')->get()
Article::create(['titre'=>'...','contenu'=>'...'])
Article::find(1)->update(['titre'=>'Nouveau'])
Article::find(1)->delete()
Article::latest()->paginate(10)    // Paginé
Article::count(); Article::sum('vues');
Article::with('auteur')->get()     // Eager Loading ✅
Article::with(['auteur','tags','commentaires'])->get()`},
  {title:"🎨 Blade",color:C.pink,code:`{{ $var }}                 {{-- Sécurisé (escape HTML) --}}
{!! $html !!}              {{-- HTML brut (attention XSS) --}}
{{ $var ?? 'défaut' }}
@if($cond)..@elseif($c)..@else..@endif
@unless($cond)..@endunless
@foreach($items as $item)..@endforeach
@forelse($items as $i)..@empty..@endforelse
@auth..@endauth  @guest..@endguest
@can('edit',$article)..@endcan
@extends('layouts.app')
@section('content')..@endsection  @yield('content')
@include('partials.nav')
<form method="POST">@csrf @method('DELETE')...</form>
{{ route('articles.show',$article) }}
{{ asset('images/logo.png') }}`},
  {title:"🔗 Relations",color:C.amber,code:`// User.php
public function articles(){ return $this->hasMany(Article::class); }
public function profil(){ return $this->hasOne(Profil::class); }

// Article.php
public function auteur(){ return $this->belongsTo(User::class); }
public function tags(){ return $this->belongsToMany(Tag::class); }
public function commentaires(){ return $this->hasMany(Commentaire::class); }

// Eager Loading
Article::with('auteur')->get()        // 2 requêtes seulement ✅
Article::with(['auteur','tags'])->get()
$article->tags()->attach([1,2,3])
$article->tags()->sync([1,4])
$article->tags()->detach(2)`},
  {title:"🗄️ Migrations",color:C.teal,code:`$table->id();
$table->string('titre',255);
$table->text('contenu');
$table->integer('vues')->default(0);
$table->decimal('prix',8,2);
$table->boolean('actif')->default(true);
$table->timestamp('publié_le')->nullable();
$table->enum('statut',['brouillon','publié']);
$table->json('meta');
$table->timestamps();                // created_at + updated_at
$table->softDeletes();               // deleted_at
$table->foreignId('user_id')->constrained()->onDelete('cascade');`},
  {title:"✅ Validation",color:C.lime,code:`$validated = $request->validate([
    'titre'  => 'required|string|max:255',
    'email'  => 'required|email|unique:users,email,'.$user->id,
    'age'    => 'required|integer|min:18|max:120',
    'photo'  => 'nullable|image|mimes:jpg,png,webp|max:2048',
    'statut' => 'in:brouillon,publié',
    'pass'   => 'required|confirmed|min:8',
    'cat_id' => 'required|exists:categories,id',
]);
// Form Request : php artisan make:request StoreArticleRequest
// Dans Blade :
@error('titre')<span>{{ $message }}</span>@enderror
<input value="{{ old('titre') }}">`},
  {title:"🔐 Auth",color:C.red,code:`auth()->user()          // Objet User ou null
auth()->id()            // ID ou null
auth()->check()         // true/false
Auth::logout();
Hash::make('password')  // Hasher
Hash::check('pass',$h)  // Vérifier
Route::middleware('auth')->group(fn()=>{...})
@auth Bonjour {{ auth()->user()->name }} @endauth
@guest <a href="/login">Connexion</a> @endguest
@can('update',$article) <a>Modifier</a> @endcan`},
];

// ─── UI HELPERS ───────────────────────────────────────────────────────────────
function Ring({ pct, color, size=52, stroke=4 }) {
  const r = size/2 - stroke - 1, circ = 2*Math.PI*r;
  return (
    <svg width={size} height={size} style={{transform:"rotate(-90deg)",flexShrink:0}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.faint} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={pct===0?C.faint:color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={circ*(1-Math.min(pct,100)/100)}
        strokeLinecap="round" style={{transition:"stroke-dashoffset .8s ease"}}/>
      <text x={size/2} y={size/2+4} textAnchor="middle" fill={pct===0?C.muted:C.text}
        fontSize={size<48?9:11} fontWeight={700}
        style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>
        {pct}%
      </text>
    </svg>
  );
}

function Code({ src }) {
  const [cp,setCp] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(src).catch(()=>{}); setCp(true); setTimeout(()=>setCp(false),2000); };
  const h = src
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/(#[^\n]*)/g,'<span style="color:#6A9955;font-style:italic">$1</span>')
    .replace(/(\/\/[^\n]*)/g,'<span style="color:#6A9955;font-style:italic">$1</span>')
    .replace(/({{--[\s\S]*?--}})/g,m=>`<span style="color:#6A9955;font-style:italic">${m}</span>`)
    .replace(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g,'<span style="color:#CE9178">$1</span>')
    .replace(/\b(class|function|public|private|protected|return|use|namespace|extends|new|if|else|elseif|foreach|as|echo|fn|true|false|null|void|string|int|array|static|match|enum|require|include)\b/g,'<span style="color:#569CD6">$1</span>')
    .replace(/\b(Route|Article|User|Controller|Model|Request|Response|DB|Auth|Schema|Blueprint|Hash|Mail|Storage|Cache|Config|View|Redirect|Log)\b/g,'<span style="color:#4EC9B0">$1</span>')
    .replace(/\b(with|where|get|all|find|findOrFail|create|update|delete|save|first|firstOrFail|paginate|latest|orderBy|select|hasOne|hasMany|belongsTo|belongsToMany|middleware|resource|name|only|except|attach|detach|sync|count|sum|constrained|onDelete|nullable|unique|default|validate|redirect|route|view)\b(?=\()/g,'<span style="color:#DCDCAA">$1</span>');
  return (
    <div style={{position:"relative",margin:"10px 0"}}>
      <pre style={{background:"#0a0a10",border:`1px solid ${C.border}`,borderRadius:10,padding:"14px 16px",fontFamily:"Consolas,'Courier New',monospace",fontSize:12.5,lineHeight:1.85,overflowX:"auto",color:"#d4d4d4",margin:0}} dangerouslySetInnerHTML={{__html:h}}/>
      <button onClick={copy} style={{position:"absolute",top:8,right:8,background:C.faint,color:C.muted,border:"none",borderRadius:6,padding:"3px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>{cp?"✓ Copié":"Copier"}</button>
    </div>
  );
}

function Tbl({ headers, rows }) {
  return (
    <div style={{overflowX:"auto",margin:"10px 0"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12.5}}>
        <thead><tr>{headers.map(h=><th key={h} style={{padding:"8px 12px",background:C.faint,color:C.muted,fontWeight:600,textAlign:"left",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row,i)=>(
          <tr key={i} style={{background:i%2===0?C.card:C.card2}}>
            {row.map((cell,j)=><td key={j} style={{padding:"7px 12px",color:j===0?C.teal:C.text,fontFamily:j===0?"monospace":"inherit",fontSize:j===0?12:12.5,borderBottom:`1px solid ${C.faint}`}}>{cell}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function MVCDiagram() {
  return (
    <div style={{background:C.bg,borderRadius:12,padding:20,margin:"12px 0"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {[
          {l:"🌐 Navigateur",s:"Requête HTTP",bg:C.faint,c:C.muted},
          {l:"→",s:"",bg:"transparent",c:C.faint},
          {l:"🛣️ Routes",s:"routes/web.php",bg:C.purple+"20",c:C.purple},
          {l:"→",s:"",bg:"transparent",c:C.faint},
          {l:"🎮 Contrôleur",s:"app/Http/Controllers/",bg:C.blue+"20",c:C.blue},
        ].map((x,i)=>x.l==="→"?(
          <div key={i} style={{color:C.faint,fontSize:20}}>→</div>
        ):(
          <div key={i} style={{background:x.bg,border:`1.5px solid ${x.c}50`,borderRadius:10,padding:"10px 16px",textAlign:"center"}}>
            <div style={{fontSize:15,fontWeight:700,color:x.c}}>{x.l}</div>
            <div style={{fontSize:10,color:C.muted,marginTop:2}}>{x.s}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"center",gap:32}}>
        {[
          {l:"🗄️ Modèle",s:"app/Models/",c:C.green},
          {l:"🎨 Vue Blade",s:"resources/views/",c:C.pink},
        ].map(x=>(
          <div key={x.l} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
            <div style={{color:C.faint,fontSize:16}}>↕</div>
            <div style={{background:x.c+"15",border:`1.5px solid ${x.c}50`,borderRadius:10,padding:"10px 18px",textAlign:"center"}}>
              <div style={{fontSize:14,fontWeight:700,color:x.c}}>{x.l}</div>
              <div style={{fontSize:10,color:C.muted,marginTop:2}}>{x.s}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FolderTree() {
  const items = [
    {d:0,n:"📁 mon-blog/",c:C.text},
    {d:1,n:"📁 app/",c:C.teal,note:"Code principal"},
    {d:2,n:"📁 Http/Controllers/",c:C.teal,note:"Contrôleurs"},
    {d:2,n:"📁 Http/Middleware/",c:C.teal,note:"Middleware"},
    {d:2,n:"📁 Http/Requests/",c:C.teal,note:"Form Requests"},
    {d:2,n:"📁 Models/",c:C.teal,note:"Modèles Eloquent"},
    {d:1,n:"📁 config/",c:C.blue,note:"Fichiers de configuration"},
    {d:1,n:"📁 database/",c:C.amber},
    {d:2,n:"📁 migrations/",c:C.amber,note:"Schéma de BD"},
    {d:2,n:"📁 seeders/",c:C.amber,note:"Données de test"},
    {d:2,n:"📁 factories/",c:C.amber,note:"Générateurs"},
    {d:1,n:"📁 public/",c:C.red,note:"⚠️ SEUL dossier public !"},
    {d:2,n:"📄 index.php",c:C.red,note:"Front Controller"},
    {d:1,n:"📁 resources/",c:C.pink},
    {d:2,n:"📁 views/",c:C.pink,note:"Templates Blade (.blade.php)"},
    {d:2,n:"📁 css/ & js/",c:C.pink,note:"Assets avant compilation"},
    {d:1,n:"📁 routes/",c:C.purple},
    {d:2,n:"📄 web.php",c:C.purple,note:"Routes web"},
    {d:2,n:"📄 api.php",c:C.purple,note:"Routes API REST"},
    {d:1,n:"📁 storage/",c:C.muted,note:"Logs, cache, uploads"},
    {d:1,n:"📄 .env",c:C.red,note:"⚠️ Secrets (ne pas committer !)"},
    {d:1,n:"📄 composer.json",c:C.muted,note:"Dépendances PHP"},
  ];
  return (
    <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px 18px",margin:"12px 0",fontFamily:"monospace",lineHeight:2.2}}>
      {items.map((x,i)=>(
        <div key={i} style={{paddingLeft:x.d*18,display:"flex",gap:12,alignItems:"center"}}>
          <span style={{color:x.c,fontSize:12.5}}>{x.n}</span>
          {x.note&&<span style={{color:C.faint,fontSize:11,fontFamily:"sans-serif"}}>← {x.note}</span>}
        </div>
      ))}
    </div>
  );
}

// ─── QUIZ COMPONENT ───────────────────────────────────────────────────────────
function QuizBlock({ questions, onFinish, title="" }) {
  const [qi,setQi] = useState(0);
  const [ans,setAns] = useState({});
  const [done,setDone] = useState(false);
  const go = i => { if(ans[qi]!==undefined)return; setAns(p=>({...p,[qi]:i})); };
  const next = () => { if(qi<questions.length-1) setQi(qi+1); else setDone(true); };
  const score = questions.reduce((a,q,i)=>a+(ans[i]===q.ans?1:0),0);

  if(done){
    const pct = Math.round(score/questions.length*100);
    const pass = pct>=60;
    return (
      <div style={{textAlign:"center",padding:"24px 0",animation:"fadeIn .3s"}}>
        <Ring pct={pct} color={pct>=70?C.green:pct>=50?C.amber:C.red} size={90} stroke={6}/>
        <div style={{fontSize:24,fontWeight:800,margin:"14px 0 6px",color:pct>=70?C.green:pct>=50?C.amber:C.red}}>
          {score}/{questions.length} — {pct>=70?"🎉 Excellent !":pct>=60?"👍 Bien !":pct>=50?"📚 Presque !":"❌ À retravailler"}
        </div>
        <div style={{color:C.muted,marginBottom:20,fontSize:14}}>
          {pct>=80?"Maîtrise parfaite.":pct>=60?"Module validé ! Continue.":"Relis le cours puis recommence."}
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"center",marginBottom:20}}>
          <button onClick={()=>{setQi(0);setAns({});setDone(false);}} style={{background:C.faint,color:C.text,border:"none",borderRadius:8,padding:"10px 20px",fontSize:13.5,cursor:"pointer",fontWeight:600}}>🔄 Recommencer</button>
          {pass && onFinish && <button onClick={onFinish} style={{background:C.green,color:"#fff",border:"none",borderRadius:8,padding:"10px 20px",fontSize:13.5,cursor:"pointer",fontWeight:700}}>✓ Module suivant →</button>}
        </div>
        <div style={{textAlign:"left"}}>
          {questions.map((q,i)=>(
            <div key={i} style={{background:C.card,border:`1px solid ${ans[i]===q.ans?C.green+"40":C.red+"40"}`,borderRadius:8,padding:"10px 14px",margin:"6px 0",display:"flex",gap:10}}>
              <span style={{fontSize:15,flexShrink:0}}>{ans[i]===q.ans?"✅":"❌"}</span>
              <div><div style={{fontSize:13,color:C.text,marginBottom:2}}>{q.q}</div><div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{q.exp}</div></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const q = questions[qi];
  return (
    <div style={{animation:"fadeIn .25s"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontSize:12,color:C.muted,fontWeight:600}}>Q {qi+1}/{questions.length}</div>
        <div style={{display:"flex",gap:4}}>{questions.map((_,i)=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:ans[i]!==undefined?(ans[i]===questions[i].ans?C.green:C.red):i===qi?C.accent:C.faint,transition:"background .2s"}}/>)}</div>
      </div>
      <div style={{height:3,background:C.faint,borderRadius:10,marginBottom:18,overflow:"hidden"}}>
        <div style={{width:`${qi/questions.length*100}%`,height:"100%",background:C.accent,transition:"width .3s"}}/>
      </div>
      <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:16,lineHeight:1.55}}>{q.q}</div>
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:14}}>
        {q.opts.map((opt,ai)=>{
          const answered=ans[qi]!==undefined, isRight=ai===q.ans, isChosen=ans[qi]===ai;
          let bg=C.card2,border=C.border,color=C.text;
          if(answered&&isRight){bg=C.green+"18";border=C.green;color=C.green;}
          else if(answered&&isChosen){bg=C.red+"18";border=C.red;color=C.red;}
          return <button key={ai} onClick={()=>go(ai)} style={{background:bg,border:`1.5px solid ${border}`,borderRadius:10,padding:"12px 16px",color,fontSize:13.5,textAlign:"left",cursor:answered?"default":"pointer",fontWeight:isChosen||(answered&&isRight)?700:400,transition:"all .15s"}}>
            <span style={{opacity:.4,marginRight:8}}>{String.fromCharCode(65+ai)}.</span>{opt}
          </button>;
        })}
      </div>
      {ans[qi]!==undefined&&(
        <div>
          {q.exp&&<div style={{background:C.green+"10",border:`1px solid ${C.green}25`,borderRadius:8,padding:"10px 14px",fontSize:13,color:C.green,marginBottom:10,lineHeight:1.6}}>💡 {q.exp}</div>}
          <div style={{textAlign:"right"}}>
            <button onClick={next} style={{background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"10px 22px",fontSize:13.5,cursor:"pointer",fontWeight:700}}>
              {qi<questions.length-1?"Suivant →":"Voir résultats"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── LESSON PAGE ──────────────────────────────────────────────────────────────
function LessonPage({ lessonId, modColor, onBack, onDone, isLocked }) {
  const c = LESSONS[lessonId];
  const [tab,setTab] = useState(c?.isFullQuiz?"quiz":"cours");
  const [showSol,setShowSol] = useState(false);

  if(isLocked) return (
    <div style={{padding:48,textAlign:"center"}}>
      <div style={{fontSize:52,marginBottom:14}}>🔒</div>
      <div style={{fontSize:18,fontWeight:700,marginBottom:8}}>Leçon verrouillée</div>
      <div style={{color:C.muted,marginBottom:24,fontSize:14}}>Termine la leçon précédente pour débloquer celle-ci.</div>
      <button onClick={onBack} style={{background:C.faint,color:C.text,border:"none",borderRadius:8,padding:"10px 20px",cursor:"pointer"}}>← Retour</button>
    </div>
  );

  if(!c) return (
    <div style={{padding:48,textAlign:"center"}}>
      <div style={{fontSize:52,marginBottom:14}}>🚧</div>
      <div style={{fontSize:18,fontWeight:700,marginBottom:8}}>Contenu en cours de rédaction</div>
      <div style={{color:C.muted,marginBottom:24}}>Ce contenu arrive bientôt !</div>
      <div style={{display:"flex",gap:10,justifyContent:"center"}}>
        <button onClick={onBack} style={{background:C.faint,color:C.text,border:"none",borderRadius:8,padding:"10px 20px",cursor:"pointer"}}>← Retour</button>
        <button onClick={onDone} style={{background:C.green,color:"#fff",border:"none",borderRadius:8,padding:"10px 20px",cursor:"pointer",fontWeight:700}}>✓ Marquer terminé</button>
      </div>
    </div>
  );

  const color = c.color||modColor||C.accent;
  const tabs = [...(c.isFullQuiz?[]:["cours"]),...(c.quiz?["quiz"]:[]),...(c.challenge?["challenge"]:[])];

  return (
    <div style={{padding:"24px 28px",maxWidth:860,margin:"0 auto",animation:"fadeIn .3s"}}>
      <button onClick={onBack} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13.5,marginBottom:18,display:"flex",alignItems:"center",gap:6}}>← Retour au module</button>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
        <span style={{background:color+"20",color,borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:700}}>{c.badge||"Cours"}</span>
      </div>
      <h1 style={{fontSize:22,fontWeight:900,color:C.text,marginBottom:10,lineHeight:1.3}}>{c.title}</h1>
      <p style={{color:C.muted,fontSize:14,lineHeight:1.7,marginBottom:22}}>{c.intro}</p>

      {tabs.length>1&&(
        <div style={{display:"flex",gap:4,marginBottom:20,background:C.card,borderRadius:10,padding:4,width:"fit-content"}}>
          {tabs.map(t=><button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",borderRadius:8,border:"none",background:tab===t?color:"transparent",color:tab===t?"#fff":C.muted,fontSize:13.5,cursor:"pointer",fontWeight:tab===t?700:400,transition:"all .15s",textTransform:"capitalize"}}>{t}</button>)}
        </div>
      )}

      {tab==="cours"&&!c.isFullQuiz&&(
        <div>
          {c.sections.map((s,i)=>(
            <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"18px 22px",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{fontSize:18}}>{s.icon}</span>
                <h3 style={{fontSize:15,fontWeight:700,color:C.text}}>{s.h}</h3>
              </div>
              {s.text&&<div style={{color:C.muted,fontSize:14,lineHeight:1.7,marginBottom:s.code||s.visual||s.table||s.stats||s.cards||s.steps?10:0}} dangerouslySetInnerHTML={{__html:s.text}}/>}
              {s.note&&<div style={{background:C.amber+"10",border:`1px solid ${C.amber}30`,borderRadius:8,padding:"8px 14px",fontSize:13,color:C.amber,margin:"8px 0",lineHeight:1.6}}>{s.note}</div>}
              {s.stats&&<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,margin:"10px 0"}}>{s.stats.map(st=><div key={st.label} style={{background:C.card2,borderRadius:10,padding:"14px 12px",textAlign:"center"}}><div style={{fontSize:22,fontWeight:900,color:st.color}}>{st.value}</div><div style={{fontSize:11.5,color:C.muted,marginTop:4}}>{st.label}</div></div>)}</div>}
              {s.cards&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:10,margin:"10px 0"}}>{s.cards.map(cc=><div key={cc.title} style={{background:C.card2,borderRadius:10,padding:"14px"}}><div style={{fontSize:20,marginBottom:6}}>{cc.icon}</div><div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:4}}>{cc.title}</div><div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{cc.desc}</div></div>)}</div>}
              {s.table&&<Tbl headers={s.table.headers} rows={s.table.rows}/>}
              {s.steps&&<div style={{display:"flex",flexDirection:"column",gap:6,margin:"8px 0"}}>{s.steps.map((st,j)=><div key={j} style={{background:C.card2,borderRadius:8,padding:"9px 14px",fontSize:13.5,color:C.text,borderLeft:`2px solid ${color}`}}>{st}</div>)}</div>}
              {s.visual==="mvc_diagram"&&<MVCDiagram/>}
              {s.visual==="folder_structure"&&<FolderTree/>}
              {s.code&&<Code src={s.code}/>}
            </div>
          ))}
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:8}}>
            {c.quiz&&!c.isFullQuiz&&<button onClick={()=>setTab("quiz")} style={{background:C.purple,color:"#fff",border:"none",borderRadius:8,padding:"11px 22px",fontSize:14,cursor:"pointer",fontWeight:700}}>🧠 Quiz →</button>}
            {c.challenge&&<button onClick={()=>setTab("challenge")} style={{background:C.amber,color:"#000",border:"none",borderRadius:8,padding:"11px 22px",fontSize:14,cursor:"pointer",fontWeight:700}}>🎯 Challenge →</button>}
            {!c.quiz&&!c.challenge&&<button onClick={onDone} style={{background:C.green,color:"#fff",border:"none",borderRadius:8,padding:"11px 22px",fontSize:14,cursor:"pointer",fontWeight:700}}>✓ Terminer la leçon</button>}
          </div>
        </div>
      )}

      {(tab==="quiz"||c.isFullQuiz)&&c.quiz&&(
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"22px 24px"}}>
          <div style={{fontSize:16,fontWeight:800,marginBottom:18}}>🧠 Quiz — {c.title}</div>
          <QuizBlock questions={c.quiz} title={c.title} onFinish={onDone}/>
        </div>
      )}

      {tab==="challenge"&&c.challenge&&(
        <div>
          <div style={{background:C.amber+"10",border:`1px solid ${C.amber}30`,borderRadius:12,padding:"20px 24px",marginBottom:14}}>
            <div style={{fontSize:16,fontWeight:800,color:C.amber,marginBottom:8}}>{c.challenge.title}</div>
            <pre style={{color:C.muted,fontSize:14,lineHeight:1.7,marginBottom:12,whiteSpace:"pre-wrap",fontFamily:"inherit"}}>{c.challenge.desc}</pre>
            <div style={{background:C.bg,borderRadius:8,padding:"10px 14px",fontSize:13,color:C.teal,borderLeft:`3px solid ${C.teal}`}}>💡 Indice : {c.challenge.hint}</div>
          </div>
          <button onClick={()=>setShowSol(!showSol)} style={{background:showSol?C.faint:C.amber,color:showSol?C.text:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontSize:13.5,cursor:"pointer",fontWeight:700,marginBottom:14}}>
            {showSol?"▼ Masquer":"▶ Voir la solution"}
          </button>
          {showSol&&<><Code src={c.challenge.solution}/><div style={{textAlign:"right",marginTop:10}}><button onClick={onDone} style={{background:C.green,color:"#fff",border:"none",borderRadius:8,padding:"11px 22px",fontSize:14,cursor:"pointer",fontWeight:700}}>✓ Challenge terminé</button></div></>}
          {c.quiz&&<div style={{marginTop:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"20px 24px"}}><div style={{fontSize:15,fontWeight:800,marginBottom:16}}>🧠 Quiz rapide</div><QuizBlock questions={c.quiz} title={c.title} onFinish={onDone}/></div>}
        </div>
      )}
    </div>
  );
}

// ─── MODULE CARD ──────────────────────────────────────────────────────────────
function ModCard({ mod, onClick }) {
  const done=mod.lessons.filter(l=>l.done).length, total=mod.lessons.length;
  const pct=mod.progress||Math.round(done/total*100);
  const tColors={theory:C.blue,practice:C.teal,quiz:C.purple,challenge:C.amber,visual:C.pink,project:C.accent};
  return (
    <div onClick={()=>!mod.locked&&onClick(mod)}
      style={{background:C.card,border:`1px solid ${mod.locked?C.faint:C.border}`,borderRadius:14,padding:"18px 20px",cursor:mod.locked?"not-allowed":"pointer",opacity:mod.locked?.4:1,transition:"border-color .2s,transform .15s",position:"relative",overflow:"hidden"}}
      onMouseEnter={e=>{if(!mod.locked){e.currentTarget.style.borderColor=mod.color+"70";e.currentTarget.style.transform="translateY(-2px)";}}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="none";}}>
      <div style={{position:"absolute",top:0,left:0,width:`${pct}%`,height:3,background:mod.color,transition:"width .8s"}}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <span style={{fontSize:22}}>{mod.icon}</span>
            <div>
              <div style={{fontWeight:700,fontSize:14,color:C.text,lineHeight:1.3}}>{mod.title}</div>
              <div style={{fontSize:11.5,color:C.muted,marginTop:2}}>{mod.sub}</div>
            </div>
          </div>
          <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",marginBottom:10}}>
            <span style={{background:mod.color+"20",color:mod.color,borderRadius:20,padding:"2px 9px",fontSize:11,fontWeight:600}}>{mod.level}</span>
            <span style={{color:C.muted,fontSize:12}}>⏱ {mod.duration}</span>
            <span style={{color:C.yellow,fontSize:12}}>⚡ {mod.xp} XP</span>
          </div>
          <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:8}}>
            {mod.lessons.map(l=><div key={l.id} title={l.title} style={{width:22,height:22,borderRadius:4,background:l.done?mod.color+"30":C.faint,color:l.done?mod.color:C.muted,fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{l.type==="quiz"?"Q":l.type==="challenge"?"⚡":l.type==="project"?"🏗":l.done?"✓":""}</div>)}
          </div>
          <div style={{fontSize:12,color:C.muted}}>{done}/{total} leçons · {pct}%</div>
        </div>
        <Ring pct={pct} color={mod.color} size={54} stroke={4}/>
      </div>
      {mod.locked&&<div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,borderRadius:14}}>🔒</div>}
    </div>
  );
}

// ─── EXAM MODE ────────────────────────────────────────────────────────────────
function ExamMode({ onExit }) {
  const [phase,setPhase] = useState("intro");
  const [timeLeft,setTimeLeft] = useState(25*60);
  const timer = useRef(null);
  useEffect(()=>{
    if(phase==="exam"){
      timer.current=setInterval(()=>setTimeLeft(t=>{if(t<=1){clearInterval(timer.current);setPhase("timeout");return 0;}return t-1;}),1000);
    }
    return()=>clearInterval(timer.current);
  },[phase]);
  const mins=String(Math.floor(timeLeft/60)).padStart(2,"0"), secs=String(timeLeft%60).padStart(2,"0"), urgent=timeLeft<5*60;
  if(phase==="timeout") return <div style={{padding:48,textAlign:"center"}}><div style={{fontSize:52}}>⏰</div><h2 style={{color:C.red,margin:"14px 0 8px"}}>Temps écoulé !</h2><button onClick={onExit} style={{background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"11px 24px",fontSize:14,cursor:"pointer",fontWeight:700,marginTop:14}}>Retour</button></div>;
  if(phase==="intro") return (
    <div style={{padding:"40px 28px",maxWidth:640,margin:"0 auto"}}>
      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{fontSize:54,marginBottom:14}}>📝</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:8}}>Mode Examen Laravel</h2>
        <p style={{color:C.muted,fontSize:14,lineHeight:1.7}}>{EXAM.length} questions · 25 minutes · Simulation réelle OFPPT</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:28}}>
        {[["📋",`${EXAM.length} questions`,"Routing, Eloquent, Blade, Auth"],["⏱️","25 minutes","Chronométré comme un vrai examen"],["🎯","Seuil 60%",`Minimum ${Math.ceil(EXAM.length*.6)} réponses correctes`],["📊","Correction","Explication de chaque réponse"]].map(([icon,title,desc])=>(
          <div key={title} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px 16px"}}><div style={{fontSize:22,marginBottom:6}}>{icon}</div><div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:3}}>{title}</div><div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{desc}</div></div>
        ))}
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"center"}}>
        <button onClick={onExit} style={{background:C.faint,color:C.text,border:"none",borderRadius:8,padding:"11px 22px",fontSize:14,cursor:"pointer",fontWeight:600}}>Annuler</button>
        <button onClick={()=>setPhase("exam")} style={{background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"11px 28px",fontSize:14,cursor:"pointer",fontWeight:800}}>🚀 Démarrer</button>
      </div>
    </div>
  );
  return (
    <div style={{padding:"22px 28px",maxWidth:740,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h2 style={{fontSize:17,fontWeight:800}}>📝 Examen Laravel — OFPPT M13</h2>
        <div style={{background:urgent?C.red+"20":C.card,border:`1px solid ${urgent?C.red:C.border}`,borderRadius:10,padding:"8px 16px",fontFamily:"monospace",fontSize:17,fontWeight:700,color:urgent?C.red:C.text}}>⏱ {mins}:{secs}</div>
      </div>
      <QuizBlock questions={EXAM} title="Examen" onFinish={onExit}/>
    </div>
  );
}

// ─── NOTES ────────────────────────────────────────────────────────────────────
function Notes({ notes, setNotes }) {
  const [text,setText] = useState(""), [tag,setTag] = useState("général");
  const tagC = {général:C.muted,important:C.red,révision:C.amber,question:C.purple};
  const add = ()=>{ if(!text.trim())return; setNotes([...notes,{id:Date.now(),text:text.trim(),tag,date:new Date().toLocaleDateString("fr-FR")}]); setText(""); };
  const del = id => setNotes(notes.filter(x=>x.id!==id));
  return (
    <div style={{padding:"24px 28px",maxWidth:760,margin:"0 auto"}}>
      <h2 style={{fontSize:20,fontWeight:800,marginBottom:6}}>📝 Mes notes</h2>
      <p style={{color:C.muted,fontSize:14,marginBottom:22}}>Sauvegardées localement dans ton navigateur — elles sont privées à toi seul.</p>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"16px 18px",marginBottom:20}}>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Note, concept important, question, erreur à retenir..." style={{width:"100%",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 14px",color:C.text,fontSize:14,resize:"vertical",minHeight:80,outline:"none",fontFamily:"inherit"}}/>
        <div style={{display:"flex",gap:8,alignItems:"center",marginTop:10,flexWrap:"wrap"}}>
          {Object.keys(tagC).map(t=><button key={t} onClick={()=>setTag(t)} style={{background:tag===t?tagC[t]+"30":C.faint,color:tag===t?tagC[t]:C.muted,border:`1px solid ${tag===t?tagC[t]:"transparent"}`,borderRadius:20,padding:"4px 12px",fontSize:12,cursor:"pointer",fontWeight:tag===t?700:400}}>{t}</button>)}
          <button onClick={add} style={{marginLeft:"auto",background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"8px 18px",fontSize:13.5,cursor:"pointer",fontWeight:700}}>+ Ajouter</button>
        </div>
      </div>
      {notes.length===0?<div style={{textAlign:"center",padding:"32px 0",color:C.muted}}>📓 Aucune note. Commence à prendre des notes pendant les cours !</div>:
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {[...notes].reverse().map(n=>(
            <div key={n.id} style={{background:C.card,border:`1px solid ${C.border}`,borderLeft:`3px solid ${tagC[n.tag]||C.muted}`,borderRadius:10,padding:"12px 16px",display:"flex",gap:12,alignItems:"flex-start"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:4}}>
                  <span style={{background:(tagC[n.tag]||C.muted)+"20",color:tagC[n.tag]||C.muted,borderRadius:20,padding:"1px 8px",fontSize:11,fontWeight:600}}>{n.tag}</span>
                  <span style={{fontSize:11,color:C.muted}}>{n.date}</span>
                </div>
                <div style={{fontSize:14,color:C.text,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{n.text}</div>
              </div>
              <button onClick={()=>del(n.id)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,padding:4}}>🗑</button>
            </div>
          ))}
        </div>}
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
const NAV=[{id:"dashboard",icon:"⊞",label:"Dashboard"},{id:"curriculum",icon:"📚",label:"Curriculum"},{id:"exam",icon:"📝",label:"Examen"},{id:"cheatsheet",icon:"⚡",label:"Cheat Sheet"},{id:"notes",icon:"📓",label:"Notes"}];

export default function App(){
  // ── Initialisation STABLE de l'UID (ne change jamais au refresh) ──
  const [uid] = useState(() => getOrCreateUserId());

  // ── État done : juste un dict { lessonId: true } ─────────────────
  // Chargé une seule fois depuis localStorage au montage
  const [doneSet, setDoneSetRaw] = useState(() => loadDoneSet(uid));

  // Wrapper qui sauvegarde automatiquement dans localStorage à chaque changement
  const setDoneSet = useCallback((updater) => {
    setDoneSetRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveDoneSet(uid, next);
      return next;
    });
  }, [uid]);

  // ── Notes ─────────────────────────────────────────────────────────
  const [notes, setNotesRaw] = useState(() => loadNotes(uid));
  const setNotes = useCallback((updater) => {
    setNotesRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveNotes(uid, next);
      return next;
    });
  }, [uid]);

  // ── Navigation ────────────────────────────────────────────────────
  const [view,setView] = useState("dashboard");
  const [selModId,setSelModId] = useState(null);
  const [selLessonId,setSelLessonId] = useState(null);
  const [sideOpen,setSideOpen] = useState(true);
  const [sheetIdx,setSheetIdx] = useState(0);

  // ── Modules calculés à partir de doneSet (re-calculé à chaque changement) ──
  // C'est la SOURCE DE VÉRITÉ : structure statique + état done
  const modules = buildModules(doneSet);

  // Stats globales
  const allLessons = modules.flatMap(m => m.lessons);
  const totalDone = allLessons.filter(l => l.done).length;
  const totalLessons = allLessons.length;
  const totalXp = allLessons.filter(l => l.done).reduce((a,l) => a + l.xp, 0);
  const totalXpMax = allLessons.reduce((a,l) => a + l.xp, 0);
  const globalPct = totalLessons ? Math.round(totalDone / totalLessons * 100) : 0;
  const level = totalXp === 0 ? "🌱 Débutant" : totalXp < 300 ? "📗 Novice" : totalXp < 700 ? "⚡ Intermédiaire" : totalXp < 1200 ? "🔥 Avancé" : "🏆 Expert";

  // Module et leçon sélectionnés
  const currentMod = selModId ? modules.find(m => m.id === selModId) : null;
  const selLesson = selLessonId && currentMod ? currentMod.lessons.find(l => l.id === selLessonId) : null;

  // ── Vérification de verrouillage BASÉE SUR doneSet ────────────────
  // Une leçon est verrouillée si :
  // 1. Son module est locked (module précédent pas completé)
  // 2. La leçon précédente dans le même module n'est pas done
  const isLessonLocked = useCallback((mod, idx) => {
    if (mod.locked) return true;
    if (idx === 0) return false;
    // La leçon précédente doit être done
    return !mod.lessons[idx - 1].done;
  }, []);

  // ── Marquer une leçon comme terminée ─────────────────────────────
  const completeLesson = useCallback((lessonId) => {
    setDoneSet(prev => ({ ...prev, [lessonId]: true }));
  }, [setDoneSet]);

  // ── Navigation ────────────────────────────────────────────────────
  const goTo = (v) => {
    setView(v);
    if (!["module","lesson"].includes(v)) {
      setSelModId(null);
      setSelLessonId(null);
    }
  };

  const openModule = (mod) => {
    setSelModId(mod.id);
    setView("module");
  };

  const openLesson = (mod, lesson) => {
    setSelModId(mod.id);
    setSelLessonId(lesson.id);
    setView("lesson");
  };

  // ── Handler fin de leçon ─────────────────────────────────────────
  const handleLessonDone = useCallback(() => {
    if (!currentMod || !selLesson) return;
    completeLesson(selLesson.id);
    // Trouver la prochaine leçon dans le module
    const idx = currentMod.lessons.findIndex(l => l.id === selLesson.id);
    const nextLesson = currentMod.lessons[idx + 1];
    if (nextLesson) {
      setSelLessonId(nextLesson.id);
    } else {
      setView("module");
      setSelLessonId(null);
    }
  }, [currentMod, selLesson, completeLesson]);

  return (
    <div style={{background:C.bg,minHeight:"100vh",display:"flex",fontFamily:"'Segoe UI',system-ui,-apple-system,sans-serif",color:C.text}}>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:${C.surf}}
        ::-webkit-scrollbar-thumb{background:${C.faint};border-radius:10px}
        button,textarea,input{font-family:inherit;}
      `}</style>

      {/* SIDEBAR */}
      {sideOpen&&(
        <aside style={{width:252,background:C.surf,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",flexShrink:0,zIndex:20}}>
          <div style={{padding:"18px 16px 14px",borderBottom:`1px solid ${C.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${C.accent},${C.a2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>⚡</div>
              <div><div style={{fontWeight:900,fontSize:15,color:C.text,letterSpacing:-.3}}>LaravelEdu</div><div style={{fontSize:11,color:C.muted}}>OFPPT · Module M13 <hr /> Walid ELKHADIR</div></div>
            </div>
            <div style={{background:C.card,borderRadius:10,padding:"12px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
                <span style={{fontSize:12,color:C.muted}}>Progression</span>
                <span style={{fontSize:12,fontWeight:800,color:globalPct===0?C.muted:C.accent}}>{globalPct}%</span>
              </div>
              <div style={{height:5,background:C.faint,borderRadius:10,overflow:"hidden"}}>
                <div style={{width:`${globalPct}%`,height:"100%",background:globalPct===0?C.faint:`linear-gradient(90deg,${C.accent},${C.a2})`,borderRadius:10,transition:"width .8s ease"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:7}}>
                <span style={{fontSize:11,color:C.muted}}>{totalDone}/{totalLessons} leçons</span>
                <span style={{fontSize:11,color:totalXp===0?C.muted:C.yellow,fontWeight:700}}>⚡ {totalXp} XP</span>
              </div>
            </div>
          </div>
          <nav style={{flex:1,padding:"10px 10px",overflowY:"auto"}}>
            {NAV.map(n=>(
              <button key={n.id} onClick={()=>goTo(n.id)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:"none",background:view===n.id&&!["module","lesson"].includes(view)?C.accent+"18":"transparent",color:view===n.id&&!["module","lesson"].includes(view)?C.accent:C.muted,fontSize:13.5,cursor:"pointer",fontWeight:700,marginBottom:2,transition:"all .15s",textAlign:"left"}}>
                <span style={{fontSize:16,width:20,textAlign:"center"}}>{n.icon}</span>{n.label}
              </button>
            ))}
            {["module","lesson"].includes(view)&&currentMod&&(
              <div style={{marginTop:16,paddingTop:16,borderTop:`1px solid ${C.faint}`}}>
                <div style={{fontSize:10,color:C.muted,padding:"0 12px 6px",textTransform:"uppercase",letterSpacing:1,fontWeight:700}}>{currentMod.icon} {currentMod.title}</div>
                {currentMod.lessons.map((l,i)=>{
                  const locked=isLessonLocked(currentMod,i);
                  return <button key={l.id} onClick={()=>{if(!locked)openLesson(currentMod,l);}}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"7px 12px",borderRadius:8,border:"none",background:selLessonId===l.id?C.faint:"transparent",color:locked?C.faint:l.done?C.text:C.muted,fontSize:12.5,cursor:locked?"not-allowed":"pointer",textAlign:"left",marginBottom:1,transition:"background .12s"}}>
                    <span style={{fontSize:9,color:l.done?C.green:locked?C.faint:C.muted,flexShrink:0}}>{l.done?"●":locked?"🔒":"○"}</span>
                    <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l.title}</span>
                  </button>;
                })}
              </div>
            )}
          </nav>
          <div style={{padding:"12px 14px",borderTop:`1px solid ${C.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:34,height:34,borderRadius:"50%",background:`linear-gradient(135deg,${C.purple},${C.blue})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>👤</div>
              <div><div style={{fontSize:13,fontWeight:700,color:C.text}}>Stagiaire OFPPT</div><div style={{fontSize:11,color:totalXp===0?C.muted:C.yellow,fontWeight:600}}>{level}</div></div>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN */}
      <main style={{flex:1,overflow:"auto",display:"flex",flexDirection:"column"}}>
        <header style={{background:C.surf,borderBottom:`1px solid ${C.border}`,padding:"12px 22px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
          <button onClick={()=>setSideOpen(!sideOpen)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18,padding:"4px 6px",borderRadius:6}}>☰</button>
          <div style={{flex:1,fontSize:15,fontWeight:700,color:C.text}}>
            {view==="dashboard"?"Tableau de bord":view==="curriculum"?"Curriculum":view==="module"&&currentMod?currentMod.title:view==="lesson"&&selLesson?selLesson.title:view==="exam"?"Mode Examen":view==="cheatsheet"?"Cheat Sheet Laravel 11":"Notes"}
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>goTo("exam")} style={{background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"8px 16px",fontSize:13,cursor:"pointer",fontWeight:700}}>📝 Examen</button>
            <button onClick={()=>goTo("cheatsheet")} style={{background:C.faint,color:C.text,border:"none",borderRadius:8,padding:"8px 16px",fontSize:13,cursor:"pointer",fontWeight:600}}>⚡ Cheat Sheet</button>
          </div>
        </header>

        <div style={{flex:1}}>

          {/* ─── DASHBOARD ─── */}
          {view==="dashboard"&&(
            <div style={{padding:"28px 32px",animation:"fadeIn .3s"}}>
              <div style={{marginBottom:28}}>
                <h1 style={{fontSize:26,fontWeight:900,marginBottom:6,background:`linear-gradient(135deg,${C.accent},${C.amber})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
                  {totalDone===0?"Prêt à commencer ? 🚀":"Bon retour ! 👋"}
                </h1>
                <p style={{color:C.muted,fontSize:14.5}}>
                  {totalDone===0?"Commence par le Module 1":
                   `Tu as complété ${totalDone} leçon${totalDone>1?"s":""} sur ${totalLessons}. Continue !`}
                </p>
              </div>

              {/* STATS */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:28}}>
                {[
                  {label:"Progression globale",value:`${globalPct}%`,icon:"📊",color:globalPct===0?C.muted:C.accent,sub:`${totalDone}/${totalLessons} leçons`},
                  {label:"XP accumulés",value:`${totalXp}`,icon:"⚡",color:totalXp===0?C.muted:C.yellow,sub:`/ ${totalXpMax} XP total`},
                  {label:"Modules débloqués",value:modules.filter(m=>!m.locked).length,icon:"📖",color:modules.filter(m=>!m.locked).length<=1?C.muted:C.blue,sub:`/ ${modules.length} modules`},
                  {label:"Modules terminés",value:modules.filter(m=>m.progress===100).length,icon:"🏆",color:C.amber,sub:"100% complétés"},
                ].map(s=>(
                  <div key={s.label} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"18px 20px",textAlign:"center"}}>
                    <div style={{fontSize:26,marginBottom:8}}>{s.icon}</div>
                    <div style={{fontSize:24,fontWeight:900,color:s.color,marginBottom:3}}>{s.value}</div>
                    <div style={{fontSize:12,color:C.muted,marginBottom:2}}>{s.label}</div>
                    <div style={{fontSize:11,color:C.faint}}>{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* XP LEVEL BAR */}
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"18px 24px",marginBottom:20}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:15}}>Niveau : <span style={{color:totalXp===0?C.muted:C.yellow}}>{level}</span></div>
                    <div style={{fontSize:12,color:C.muted,marginTop:2}}>
                      {totalXp===0?"Commence ta première leçon pour gagner des XP !":
                       totalXp<300?`${300-totalXp} XP pour Novice`:
                       totalXp<700?`${700-totalXp} XP pour Intermédiaire`:
                       totalXp<1200?`${1200-totalXp} XP pour Avancé`:"🏆 Niveau Expert atteint !"}
                    </div>
                  </div>
                  <div style={{fontSize:14,fontWeight:700,color:C.yellow}}>{totalXp} / {totalXpMax} XP</div>
                </div>
                <div style={{height:8,background:C.faint,borderRadius:10,overflow:"hidden"}}>
                  <div style={{width:`${totalXpMax?Math.round(totalXp/totalXpMax*100):0}%`,height:"100%",background:totalXp===0?C.faint:`linear-gradient(90deg,${C.yellow},${C.amber})`,borderRadius:10,transition:"width .8s ease"}}/>
                </div>
              </div>

              {/* PROCHAINE LEÇON */}
              {(()=>{
                const nextMod=modules.find(m=>!m.locked&&m.progress<100);
                if(!nextMod)return null;
                const nextLesson=nextMod.lessons.find(l=>!l.done);
                if(!nextLesson)return null;
                const idx=nextMod.lessons.indexOf(nextLesson);
                if(isLessonLocked(nextMod,idx))return null;
                return (
                  <div style={{background:`linear-gradient(135deg,${nextMod.color}18,${C.card})`,border:`1px solid ${nextMod.color}40`,borderRadius:14,padding:"20px 24px",marginBottom:20,cursor:"pointer"}}
                    onClick={()=>openLesson(nextMod,nextLesson)}>
                    <div style={{fontSize:12,fontWeight:700,color:nextMod.color,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>▶ Prochaine leçon</div>
                    <div style={{display:"flex",alignItems:"center",gap:14}}>
                      <span style={{fontSize:32}}>{nextMod.icon}</span>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:800,fontSize:16,marginBottom:4}}>{nextLesson.title}</div>
                        <div style={{fontSize:13,color:C.muted}}>{nextMod.title} · +{nextLesson.xp} XP</div>
                      </div>
                      <div style={{background:nextMod.color,color:"#fff",borderRadius:10,padding:"10px 20px",fontSize:14,fontWeight:700}}>Commencer →</div>
                    </div>
                  </div>
                );
              })()}

              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <h3 style={{fontSize:15,fontWeight:800}}>Modules</h3>
                <button onClick={()=>goTo("curriculum")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13.5,fontWeight:600}}>Voir tout →</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:14}}>
                {modules.slice(0,6).map(m=><ModCard key={m.id} mod={m} onClick={openModule}/>)}
              </div>
            </div>
          )}

          {/* ─── CURRICULUM ─── */}
          {view==="curriculum"&&(
            <div style={{padding:"28px 32px",animation:"fadeIn .3s"}}>
              <div style={{marginBottom:22}}>
                <h2 style={{fontSize:22,fontWeight:900,marginBottom:6}}>Curriculum complet</h2>
                <p style={{color:C.muted,fontSize:14}}>{modules.length} modules · {totalLessons} leçons · Du débutant à l'expert</p>
              </div>
              {["Débutant","Intermédiaire","Avancé","Expert"].map(lvl=>{
                const mods=modules.filter(m=>m.level===lvl); if(!mods.length)return null;
                const lvlColor={Débutant:C.green,Intermédiaire:C.amber,Avancé:C.red,Expert:C.accent}[lvl];
                return <div key={lvl} style={{marginBottom:28}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                    <span style={{fontSize:13,fontWeight:800,color:lvlColor}}>{lvl}</span>
                    <div style={{flex:1,height:1,background:C.faint}}/>
                    <span style={{fontSize:12,color:C.muted}}>{mods.length} modules</span>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:14}}>
                    {mods.map(m=><ModCard key={m.id} mod={m} onClick={openModule}/>)}
                  </div>
                </div>;
              })}
            </div>
          )}

          {/* ─── MODULE ─── */}
          {view==="module"&&currentMod&&(
            <div style={{padding:"28px 32px",animation:"fadeIn .3s"}}>
              <button onClick={()=>goTo("curriculum")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13.5,marginBottom:20,display:"flex",alignItems:"center",gap:6}}>← Curriculum</button>
              <div style={{display:"flex",alignItems:"flex-start",gap:18,marginBottom:22,background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"20px 24px",borderTop:`4px solid ${currentMod.color}`}}>
                <span style={{fontSize:42,flexShrink:0}}>{currentMod.icon}</span>
                <div style={{flex:1}}>
                  <h2 style={{fontSize:20,fontWeight:900,marginBottom:4}}>{currentMod.title}</h2>
                  <p style={{color:C.muted,fontSize:13.5,marginBottom:10}}>{currentMod.sub}</p>
                  <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                    <span style={{background:currentMod.color+"20",color:currentMod.color,borderRadius:20,padding:"3px 11px",fontSize:12,fontWeight:700}}>{currentMod.level}</span>
                    <span style={{color:C.muted,fontSize:13}}>⏱ {currentMod.duration}</span>
                    <span style={{color:C.yellow,fontSize:13,fontWeight:700}}>⚡ {currentMod.xp} XP</span>
                    <span style={{color:C.muted,fontSize:13}}>{currentMod.lessons.filter(l=>l.done).length}/{currentMod.lessons.length} terminées</span>
                  </div>
                  <div style={{height:5,background:C.faint,borderRadius:10,marginTop:12,overflow:"hidden"}}>
                    <div style={{width:`${currentMod.progress}%`,height:"100%",background:currentMod.color,transition:"width .8s"}}/>
                  </div>
                </div>
                <Ring pct={currentMod.progress} color={currentMod.color} size={68} stroke={5}/>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {currentMod.lessons.map((l,i)=>{
                  const locked=isLessonLocked(currentMod,i);
                  const tC={theory:C.blue,practice:C.teal,quiz:C.purple,challenge:C.amber,visual:C.pink,project:C.accent};
                  const tL={theory:"📖 Théorie",practice:"⚡ Pratique",quiz:"🧠 Quiz",challenge:"🎯 Challenge",visual:"🎨 Visuel",project:"🏗️ Projet"};
                  return <div key={l.id}
                    onClick={()=>{if(!locked)openLesson(currentMod,l);}}
                    style={{background:C.card,border:`1px solid ${l.done?currentMod.color+"50":C.border}`,borderLeft:`3px solid ${l.done?currentMod.color:locked?C.faint:C.border}`,borderRadius:10,padding:"14px 18px",cursor:locked?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:14,transition:"all .15s",opacity:locked?.5:1}}
                    onMouseEnter={e=>{if(!locked){e.currentTarget.style.borderLeftColor=currentMod.color;e.currentTarget.style.transform="translateX(3px)";}}}
                    onMouseLeave={e=>{e.currentTarget.style.borderLeftColor=l.done?currentMod.color:locked?C.faint:C.border;e.currentTarget.style.transform="none";}}>
                    <div style={{width:36,height:36,borderRadius:8,background:l.done?currentMod.color+"25":locked?C.faint:C.card2,display:"flex",alignItems:"center",justifyContent:"center",color:l.done?currentMod.color:locked?C.faint:C.muted,fontSize:l.done?16:13,fontWeight:700,flexShrink:0}}>
                      {l.done?"✓":locked?"🔒":i+1}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:600,fontSize:14,color:locked?C.muted:C.text,marginBottom:4}}>{l.title}</div>
                      <div style={{display:"flex",gap:8,alignItems:"center"}}>
                        <span style={{background:(tC[l.type]||C.muted)+"20",color:tC[l.type]||C.muted,borderRadius:20,padding:"2px 9px",fontSize:11,fontWeight:600}}>{tL[l.type]||l.type}</span>
                        <span style={{color:C.muted,fontSize:12}}>⚡ +{l.xp} XP</span>
                        {locked&&<span style={{color:C.faint,fontSize:12}}>— Termine la leçon précédente</span>}
                      </div>
                    </div>
                    {!locked&&<span style={{color:C.muted,fontSize:20}}>›</span>}
                  </div>;
                })}
              </div>
            </div>
          )}

          {/* ─── LESSON ─── */}
          {view==="lesson"&&selLesson&&currentMod&&(()=>{
            const lessonIdx = currentMod.lessons.findIndex(l => l.id === selLesson.id);
            const locked = isLessonLocked(currentMod, lessonIdx);
            return (
              <LessonPage
                key={selLesson.id}
                lessonId={selLesson.id}
                modColor={currentMod.color}
                isLocked={locked}
                onBack={()=>{ setView("module"); setSelLessonId(null); }}
                onDone={handleLessonDone}
              />
            );
          })()}

          {view==="exam"&&<ExamMode onExit={()=>goTo("dashboard")}/>}

          {view==="cheatsheet"&&(
            <div style={{padding:"28px 32px",animation:"fadeIn .3s"}}>
              <h2 style={{fontSize:22,fontWeight:900,marginBottom:6}}>⚡ Cheat Sheet Laravel 11</h2>
              <p style={{color:C.muted,marginBottom:22,fontSize:14}}>Toutes les commandes et patterns essentiels pour l'examen OFPPT.</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:22}}>
                {SHEETS.map((s,i)=><button key={i} onClick={()=>setSheetIdx(i)}
                  style={{padding:"7px 14px",borderRadius:20,border:`1px solid ${sheetIdx===i?s.color:C.border}`,background:sheetIdx===i?s.color+"20":C.card,color:sheetIdx===i?s.color:C.muted,fontSize:12.5,cursor:"pointer",fontWeight:sheetIdx===i?700:400,transition:"all .15s"}}>{s.title}</button>)}
              </div>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderTop:`3px solid ${SHEETS[sheetIdx].color}`,borderRadius:12,padding:"20px 24px",animation:"fadeIn .2s"}}>
                <h3 style={{fontSize:15,fontWeight:800,color:SHEETS[sheetIdx].color,marginBottom:14}}>{SHEETS[sheetIdx].title}</h3>
                <Code src={SHEETS[sheetIdx].code}/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:10,marginTop:20}}>
                {SHEETS.filter((_,i)=>i!==sheetIdx).map((s,i)=>(
                  <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderLeft:`3px solid ${s.color}`,borderRadius:10,padding:"12px 16px",cursor:"pointer"}} onClick={()=>setSheetIdx(SHEETS.indexOf(s))}>
                    <div style={{fontSize:13,fontWeight:700,color:s.color,marginBottom:4}}>{s.title}</div>
                    <div style={{fontSize:12,color:C.muted}}>Voir →</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view==="notes"&&<Notes notes={notes} setNotes={setNotes}/>}
        </div>
      </main>
    </div>
  );
}