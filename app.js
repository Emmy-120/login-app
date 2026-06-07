import express from 'express';
import session from 'express-session';
import bcrypt from 'bcrypt';
import pg from 'pg';

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: 'your_secret_key',
  resave: false,
  saveUninitialized: true
}));    

app.set('view engine', 'ejs');
app.set('views', './view');

const db = new pg.Client({
  user: 'postgres',
  host: 'localhost',
  database: 'world',
  password: 'emmy',
  port: 5432,
});

db.connect();

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/register', (req,res)=> {
    res.render('register');
});

app.post('/register', async (req,res)=>{
    const {email, password} = req.body;
    const hash = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO login_users (email, password) VALUES ($1, $2)', [email, hash]);
    res.redirect('/login');
});

app.get('/login', (req,res)=>{
    res.render('login')
});

app.post('/login', async(req,res)=>{
    const {email, password} = req.body;
    const result = await db.query('SELECT * FROM login_users WHERE email = $1', [email]);

    if(result.rows.length === 0) {
        return res.send('Invalid email or password');
    }

    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password);

    if(!match){
        return res.send('wrong password');
    }

    req.session.userId = user.id;

    res.redirect('/dashboard');
});

app.get('/dashboard', (req,res)=>{
    if(!req.session.userId) {
        return res.redirect('/login');
    }
    res.render('dashboard');
});

app.get('/logout', (req,res)=>{
    req.session.destroy();
    res.redirect('/login');
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});