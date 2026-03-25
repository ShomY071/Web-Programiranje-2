//callback f-ja
function ajaxCB(imeFajla, rezultat){ 
    $.ajax({
        url: "data/" + imeFajla,
        method: "get",
        dataType: "json",
        success: rezultat,
        error: function(xhr){
            var message="";
            var divForError=document.getElementById("processing-error");
            if(xhr.status==0){
                message = "Verify your network connection";
            }
            else if(xhr.status==400){
                message="The server cannot or will not process the request due to something that is perceived to be a client error ";
            }
            else if(xhr.status==404){
                message="Page not found";
            }
            else if(xhr.status==408){
                message="The server would like to shut down this unused";    
            }
            else if(xhr.status==500){
                message="Server is currently unable to handle this request. HTTP ERROR 500";
            }
            else{
                message="Uncaught error";
            }
            $(divForError).html(message);
        }
    });
}

let proizvodi = [];
let proizvodiUKorpi = [];

window.onload = function () {
    if(localStorage.getItem('proizvodUKorpi')){
        proizvodiUKorpi = JSON.parse(localStorage.getItem('proizvodUKorpi'));
    } 

    // ispis korpe
    ispisiKorpu();
    //azuzirajKolicinuProizvoda();

    //ajax zahtev - meni
    ajaxCB("meni.json", function(rezultat) {
        kreirajMeni(rezultat);
    })

    //ajax zahtev - autor
    ajaxCB("autor.json", function(rezultat) {
        localStorage.setItem("podaciAutor", JSON.stringify(rezultat));
        ispisiAutora(rezultat);
    })
    //ajax zahtev - proizvodi
    ajaxCB("proizvodi.json", function(rezultat) {
        localStorage.setItem("nizProizvoda", JSON.stringify(rezultat));
        ispisProizvoda(rezultat);
    })
    //ajax zahtev - tim na about.html
    ajaxCB("tim.json", function(rezultat) {
        localStorage.setItem("nizTim", JSON.stringify(rezultat));
        ispisTima(rezultat);
    })

    //ajax zahtev - kategorije
    ajaxCB("kategorije.json", function(rezultat) {
        kreirajCheckBoxKat(rezultat);
    })

    //ajax zahtev - sortiranje
    ajaxCB("sortiranje.json", function(rezultat) {
        kreirajPadajucuListu("Sort by", "sortiraj", "#sortiranje", rezultat);
    })

    $(".cart-quantity").html(`(${proizvodiUKorpi.length})`);
    $("#cart-part").click(function() {
        if (proizvodiUKorpi == [] || proizvodiUKorpi == null)
            prikaziPraznuKorpu();
        else    
            ispisiKorpu(proizvodiUKorpi);
    })
}
function filterChange() {
    ajaxCB("proizvodi.json", ispisProizvoda);
}
   

//f-ja za kreiranje menija
function kreirajMeni(nizMeni){
    let html = 
    `<nav class="classy-navbar justify-content-between" id="alazeaNav">
        <a href="index.html" class="nav-brand"><img src="img/core-img/logo.png" alt="Logo image"/></a>
        <div class="classy-navbar-toggler">
            <span class="navbarToggler"><span></span><span></span><span></span></span>
        </div>
        <div class="classy-menu">
            <div class="classycloseIcon">
                <div class="cross-wrap"><span class="top"></span><span class="bottom"></span></div>
            </div>
            <div class="classynav">
                <ul>`;
    
    for(let stavkaMenija of nizMeni){
        if(stavkaMenija.id == 6){
            html+=`<li><a href="${stavkaMenija.href}" target="_blank">${stavkaMenija.tekst}</a></li>`
        }
        else{
            html+=`<li><a href="${stavkaMenija.href}">${stavkaMenija.tekst}</a></li>`;
        }
        
    }
       
    $("#meni").html(html);
}
//f-ja za ispis proizvoda
function ispisProizvoda(nizProizvoda) {
    let html = '';
    proizvodi = JSON.parse(localStorage.getItem("nizProizvoda"));
    nizProizvoda = filtrirajPoKategoriji(nizProizvoda);
   
    if(nizProizvoda.length == 0){
        html = `<div class="row">
                    <div class="col-12">
                        <p class="alert alert-danger">Trenutno nema proizvoda.</p>
                    </div>
                </div>`;
    }
    else {
        for(let proizvod of nizProizvoda){
            html += `<div class="col-12 col-sm-6 col-lg-4">
        <div class="single-product-area mb-50">
            <!-- Product Image -->
            <div class="product-img">
                <img src="${proizvod.slika}" alt="${proizvod.naziv}"/>
                <!-- Product Tag -->`
                proizvod.hot ? html += `<div class="product-tag"><a href="#">Hot</a></div>` : ""
                html += `
                <div class="product-meta d-flex">
                    <a href="cart.html" class="add-to-cart-btn"  data-toggle="modal" data-target=".exampleModalCart" data-id = "${proizvod.id}">Add to cart</a>
                </div>
                
            </div>
            <!-- Product Info -->
            <div class="product-info mt-15 text-center">
                    <p>${proizvod.naziv}</p>`
                    proizvod.cena.stara != null ? html+= `<h6><b class="text-danger"><s>${proizvod.cena.stara}$</s></b> ${proizvod.cena.nova}$</h6>` : html+= `<h6>${proizvod.cena.nova}$</h6>`
            html += `
            </div>
        </div>

        <div class="modal fade exampleModalCart" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabelCart" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabelCart">Your order</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <p>Added to cart.</p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">OK</button>
            </div>
            </div>
        </div>
        </div>

    </div>`;
        }
    }
    $("#proizvodi").html(html);
    $(".add-to-cart-btn").click(function(e) {
        e.preventDefault();
        let id = $(this).data("id");
        dodajUKorpu(id);
    });
}


//f-ja za ispis tima - about.html
function ispisTima(nizTim){
    let html = '';
    tim = JSON.parse(localStorage.getItem("nizTim"));

    if(nizTim.length == 0){
        html = `<div class="row">
                    <div class="col-12">
                        <p class="alert alert-danger">There are currently no team members.</p>
                    </div>
                </div>`;
    }
    else{
        for(let osoba of tim){
        html += `<div class="col-12 col-sm-6 col-lg-3">
        <div class="single-team-member text-center mb-100">
            <!-- Team Member Thumb -->
            <div class="team-member-thumb">
                <img src="${osoba.slika.src}" alt="${osoba.slika.alt}"/>
            </div>
            <!-- Team Member Info -->
            <div class="team-member-info mt-30">
                <h5>${osoba.osoba.ime} ${osoba.osoba.prezime}</h5>
                <p>${osoba.pozicija}</p>
            </div>
        </div>
    </div>`;
        }
    }
    $("#team-json").html(html);
}

//f-ja za kreiranje check box - kategorije
function kreirajCheckBoxKat(nizKategorija) {
    let html = '';
    $(document).on("change", ".kategorija", filterChange);
    if(nizKategorija.length == 0){
        html = `<div class="row">
                    <div class="col-12">
                        <p class="alert alert-danger">Trenutno nema proizvoda.</p>
                    </div>
                </div>`;
    }
    else {
        for(let kategorija of nizKategorija){
            html += `<div class="custom-control custom-checkbox d-flex align-items-center mb-2">
            <input type="checkbox" class="custom-control-input kategorija" id="customCheck${kategorija.id}" value="${kategorija.id}">
            <label class="custom-control-label" for="customCheck${kategorija.id}">${kategorija.naziv} <span class="text-muted"></span></label>
        </div>`;
        }
    }
    $("#kategorije").html(html);
}


 // filtriranje po kategoriji
 
 function filtrirajPoKategoriji(nizProizvoda) {
    let oznaceneKategorije = [];

    $(".kategorija:checked").each(function(el) {
        oznaceneKategorije.push(parseInt($(this).val()));
    });

    if (oznaceneKategorije.length != 0) 
        return nizProizvoda.filter(kategorija => kategorija.idKat.some(x => oznaceneKategorije.includes(x)));
    else 
        return nizProizvoda;
}


// f-ja za kreiranje dinamicke padajuce liste
function kreirajPadajucuListu(labela, id, divIspis, niz){
    let html = `<div class="form-group">
        <label>${labela}</label>
        <select id = "sort" class="custom-select widget-title" id="${id}">
            <option value="0">Select</option>`;
            for(let objekat of niz){
                html += `<option value="${objekat.id}">${objekat.naziv}</option>`
            }
    
    html += `</select>
    </div>`;
  
    $(divIspis).html(html);
}




    $(document).on("change", "#sort", function(){
        let tipSortiranja = $(this).val();
    var proizvodi = JSON.parse(localStorage.getItem("nizProizvoda"));
    
    proizvodi.sort(function(a, b){
        // cena rastuce
        if(tipSortiranja == 1)
            return a.cena.nova - b.cena.nova;

        // cena opadajuce
        if(tipSortiranja == 2)
           return b.cena.nova - a.cena.nova;

        // naziv rastuce
        if(tipSortiranja == 3){
            if(a.naziv < b.naziv){
                return -1;
            }
            else if(a.naziv > b.naziv){
                return 1;
            }
            else{
                return 0;
            }
        }

        // naziv opadajuce
        if(tipSortiranja == 4){
            if(a.naziv > b.naziv){
                return -1;
            }
            else if(a.naziv < b.naziv){
                return 1;
            }
            else{
                return 0;
            }
        }

        //najnoviji
        if(tipSortiranja == 5){
            if(a.datum > b.datum){
                return -1;
            }
            else if(a.datum < b.datum){
                return 1;
            }
            else{
                return 0;
            }
        }
    })

    ispisProizvoda(proizvodi);
    
})
//FORMA
var inputi = [
    {
        "type": "text",
        "id": "contact-name",
        "placeholder": "Your name",
        "pId" : "1"
    },
    {
        "type": "email",
        "id": "contact-email",
        "placeholder": "Your Email",
        "pId" : "2"
    },
    {
        "type": "text",
        "id": "contact-subject",
        "placeholder": "Subject",
        "pId" : "3"
    }
];
var lista = [
    {
        "value": 0,
        "text": "Choose country"
    },
    {
        "value": 1,
        "text": "New York"
    },
    {
        "value": 2,
        "text": "France"
    },
    {
        "value": 3,
        "text": "England"
    },
    {
        "value": 4,
        "text": "Serbia"
    },
];

var poruka = {
    "name": "message",
    "id": "message",
    "cols": "30",
    "rows": "10",
    "placeholder": "Message",
    "pId" : "poruka"
};
var taster = {
    "id" : "tasterKlik",
    "type": "button",
    "class": "btn alazea-btn mt-15",
    "text": "Send Message"
};

ispisForme(inputi, poruka, lista, taster);
//ispis forme
function ispisForme(inputi, poruka, lista, taster){
    var divIspisForme = document.getElementById("forma");
    let html = '';
    for(let i of inputi){
        html += `<div class="col-12 col-md-6">
        <div class="form-group">
            <input type="${i.type}" class="form-control" id="${i.id}" placeholder="${i.placeholder}" />
            <p id="${i.pId}"></p>
        </div>
    </div>`;
    }
    html += `<div id = "contact-country" class = "col-12 col-md-6">
    <select name = "drzava" id = "drzava" class = "form-control">`;
    for(let l of lista){
        html+=`<option value = ${l.value}>${l.text}</option>`
    }
    html += `</select><p id="opcija"></p>
    </div>
    <div class="col-12">
        <div class="form-group">
            <textarea class="form-control" name="${poruka.name}" id="${poruka.id}" cols="${poruka.cols}" rows="${poruka.rows}" placeholder="${poruka.placeholder}" /></textarea> 
            <p id="${poruka.pId}"></p>
        </div>
    </div>
    <div class="col-12">
        <button type="${taster.type}" class="${taster.class}" id= "${taster.id}">${taster.text}</button>
    </div>`;
    $(divIspisForme).html(html);
}
var taster0 = document.getElementById('tasterKlik');
$("#tasterKlik").on("click", validacijaForme);

//VALIDACIJA FORME
function validacijaForme() {
    let kontaktForma = document.getElementById("forma");
    let imePrezime = document.getElementById("contact-name");
    let vrednostImena = imePrezime.value;
    let mejl = document.getElementById("contact-email");
    let vrednostMejl = mejl.value;
    let naslov = document.getElementById("contact-subject");
    let vrednostNaslov = naslov.value;
    let drzava = document.getElementById("country");
    let poruka = document.getElementById("message");
    let vrednostPoruka = poruka.value;

    // Ime i prezime

    let regExIme = /^[A-ZČĆŠĐŽ]{1}[a-zčćšđž]{2,15}\s[A-ZČĆŠĐŽ]{1}[a-zčćšđž]{2,15}$/;
    if (regExIme.test(vrednostImena)) {
        $('#1').removeClass("text-danger");
        $('#1').html ("You have successfully completed the form!");
        $('#1').addClass("text-success");
    }
    else {
        $("#1").html (`Name and surname are not entered correctly. (Example: Ann Martin)`);
        $("#1").addClass("text-danger");
    }

    // E-mail adresa
    
    let regExMejl = /^\w([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,4})+$/;
    if(regExMejl.test(vrednostMejl)) {
        $("#2").removeClass("text-danger");
        $("#2").html("You have successfully filled in the field!");
        $("#2").addClass("text-success");
    }
    else {
        $("#2").html ("Email address not entered correctly. (Example: ann.Martin00@gmail.com)");	
        $("#2").addClass("text-danger");
    }

    // Naslov

    if (vrednostNaslov.length <= 0) {
        $("#3").html("You did not enter a subject!");
        $("#3").addClass("text-danger");
    }
    else {
        $("#3").removeClass("text-danger");
        $("#3").html("The subject has been forwarded!");
        $("#3").addClass("text-success");
    }

    // Drzava

if ($('#contact-country option:selected').index() == 0) {
    $("#opcija").html("You have to choose a country!");
    $("#opcija").addClass("text-danger");
}
else {
    $("#opcija").removeClass("text-danger");
    $("#opcija").html("You have successfully chosen a country!");
    $("#opcija").addClass("text-success");
}
    // Poruka

if (vrednostPoruka.length <= 0) {
    $("#poruka").html("You did not enter a message!");
    $("#poruka").addClass("text-danger");
}
else {
    $("#poruka").removeClass("text-danger");
    $("#poruka").html("The message has been forwarded!");
    $("#poruka").addClass("text-success");
}
}

//PRETRAGA - SHOP

$("#dugme-pretraga").click(function(){
    let tekst = $("#pretraga").val();

    let sviProizvodi = JSON.parse(localStorage.getItem("nizProizvoda"));

    let filtriraniProizvodi = sviProizvodi.filter(el => el.naziv.toLowerCase().includes(tekst.toLowerCase()));

    ispisProizvoda(filtriraniProizvodi);
});

// FUNKCIONALNOST DODAVANJA U KORPU

// funkcija za dodavanje proizvoda u korpu
function dodajUKorpu(id){
    if (vecPostojiUKorpi(proizvodi[id - 1])) {
        //azurirajKolicinu(proizvodi[id - 1]);
        //azuzirajKolicinuProizvoda(id)
    }
    else { 
        let proizvod = proizvodi[id - 1];
        proizvodiUKorpi.push(proizvod);
        localStorage.setItem("proizvodUKorpi", JSON.stringify(proizvodiUKorpi));
        proizvodiUKorpi = JSON.parse(localStorage.getItem('proizvodUKorpi'));
   }
    $(".cart_product_img").html(`(${proizvodiUKorpi.length})`);
}
var suma = 0;




function ispisiKorpu() {
    let html = ` <thead>
    <tr>
        <th>Products</th>
        <th>Quantity</th>
        <th>Price</th>
        <th>TOTAL</th>
        <th></th>
    </tr>
</thead>
<tbody>`;

    if (proizvodiUKorpi.length == 0 || proizvodiUKorpi == null) {
        prikaziPraznuKorpu();
        $("#suma").html("0");
        return;
    }

    for(let el of proizvodiUKorpi) {
        html += `<tr>
        <td class="cart_product_img">
            <img src="${el.slika}" alt="${el.naziv}"/>
        </td>
        <td class="qty">
            <div class="quantity">
                <select class="qty-product" data-id="${el.id}">`;
                if(el.kolicina !=1){
                    html += `<option value = ${el.kolicina}>${el.kolicina}</option>`
                }
                html +=`
                    <option value="1" > 1 </option>
                    <option value="2" > 2 </option>
                    <option value="3" > 3 </option>
                    <option value="4" > 4 </option>
                    <option value="5" > 5 </option>
                </select>
                
            </div>
        </td>
        <td class="price"><span>$${el.cena.nova}</span></td>
        <td class="total_price total-${el.id}"><span>$${(el.cena.nova * el.kolicina).toFixed(2)}</span></td>
        <td class=""><input type="button" class="delete-item btn bg-danger text-white" value="Delete" data-id = "${el.id}" /></td>
    </tr>`;
    suma += (el.cena.nova * el.kolicina).toFixed(2);
    
    }
    if (proizvodiUKorpi.length != 0 || proizvodiUKorpi != null) {
        
        let tasteri = `<div class="col-12 col-lg-6">
        <div class="cart-totals-area mt-70">
            <div class="total d-flex justify-content-between">
                <h5>Total</h5>
                <h5 id="suma"></h5>
            </div>
            <div class="checkout-btn" id="buy">
                <a href="#" class="save-order btn alazea-btn w-50" data-toggle="modal" data-target="#exampleModal">PROCEED TO CHECKOUT</a>
            </div>
            <br/>
            <div class="checkout-btn" id="remove">
                <a href="#" class="remove-all btn bg-danger text-white w-25" data-toggle="modal" data-target="#exampleModal2">CANCEL ORDER</a>
            </div>
        </div>
    </div>
    
    <div class="modal fade" id="exampleModal" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="exampleModalLabel">Your order</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <p>You have successfully ordered the products.</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">OK</button>
                </div>
                </div>
            </div>
            </div>

            <div class="modal fade" id="exampleModal2" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="exampleModalLabel">Your order</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <p>Your order has been deleted.</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">OK</button>
                </div>
                </div>
            </div>
            </div>
    
    `;
    $('#tasteri-korpa').html(tasteri);

    $(document).on("change", ".qty-product", function(){
        let idOpcija = $(this).data("id");
        let novaKolicina = $(this).val();
        azuzirajKolicinuProizvoda(idOpcija, novaKolicina);
    });
    }

   

    $('#tabela-korpa tbody').html(html);

    $(".delete-item").click(function() {
        let id = $(this).data("id");
        obrisiIzKorpe(id);
    });

    $(".remove-all").click(function() {
        obrisiCeluKorpu();
    });

    $(".save-order").click(function() {
        obrisiCeluKorpu();
    });

    $("#suma").html(function() {
        let sum = 0;
        for(let el of proizvodiUKorpi) 
            sum += el.cena.nova * el.kolicina;
        return sum.toFixed(2);
    })
}

// funkcija koja proverava da li proizvod vec postoji u korpi
function vecPostojiUKorpi(proizvod){
    return (proizvodiUKorpi.filter(el => el.id == proizvod.id).length > 0);
}

function azurirajKolicinu(proizvod) {
    let azuriranProizvod = proizvodiUKorpi.filter(el => el.id == proizvod.id)[0];
    azuriranProizvod.kolicina++;
    proizvodiUKorpi = proizvodiUKorpi.filter(el => el.id != proizvod.id);
    proizvodiUKorpi.push(azuriranProizvod);
    localStorage.setItem("proizvodUKorpi", JSON.stringify(proizvodiUKorpi));
}

// funkcija koja prikazuje sadrzaj ukoliko je korpa prazna
function prikaziPraznuKorpu(){
    let html = `<div class="row">
                    <div>
                        <p class="alert alert-danger">Your shopping cart is empty! There are currently no products to display!</p>
                    </div>
                </div>`
    $("#tabela-korpa").html(html);
}

//funkcija za brisanje artikla iz korpe
function obrisiIzKorpe(id) {
    var noviProizvodiUKorpi;
    proizvodiUKorpi = JSON.parse(localStorage.getItem('proizvodUKorpi'));
    let index = proizvodiUKorpi.findIndex(function(p){
        return p.id === id;
    })
    if(index >= 0){
        proizvodiUKorpi.splice(index, 1);
    }
    localStorage.setItem("proizvodUKorpi", JSON.stringify(proizvodiUKorpi));
    if(proizvodiUKorpi.length == 0 || proizvodiUKorpi == null){
        prikaziPraznuKorpu();
    }
    else{
        ispisiKorpu();
    }
    

}

function obrisiCeluKorpu(){
    localStorage.removeItem('proizvodUKorpi');
    prikaziPraznuKorpu();
}


function azuzirajKolicinuProizvoda(idOpcija, novaKolicina){
    let trenutnoUKorpi = JSON.parse(localStorage.getItem('proizvodUKorpi'));

    let proizvodZaAzuriranje = trenutnoUKorpi.filter(el => el.id == idOpcija)[0];
    proizvodZaAzuriranje.kolicina = novaKolicina;
    
    let novaKorpa = trenutnoUKorpi.filter(el => el.id != idOpcija);
    novaKorpa.push(proizvodZaAzuriranje);
    localStorage.setItem("proizvodUKorpi", JSON.stringify(novaKorpa));
    azurirajCenuProizvoda(idOpcija, novaKolicina);
    
}



function azurirajCenuProizvoda(id, kolicina){
    let korpa = JSON.parse(localStorage.getItem('proizvodUKorpi'));
    let azuriraj = korpa.filter(el => el.id == id)[0];
    let novaSuma = azuriraj.cena.nova * kolicina;
    
    $('.total-'+ id).html(novaSuma);
    azurirajUkupnuSumu();
}
function azurirajUkupnuSumu(){
    let korpa = JSON.parse(localStorage.getItem('proizvodUKorpi'));
    let ukupno = 0;
    for(let el of korpa){
        ukupno += el.cena.nova * el.kolicina;
    }
    $('#suma').html(ukupno);
}

function ispisiAutora(podaci){
    let html = '';
    let podaciA = JSON.parse(localStorage.getItem("podaciAutor"));
    for(let p of podaciA){
        html += `<div class="container">
        <div class="row justify-content-between">
            <div class="col-12 col-lg-5">
                <!-- Section Heading -->
                <div class="section-heading">
                    <h2>ABOUT ME</h2>
                </div>
                <p>${p.opis}</p>

                <div class="alazea-progress-bar mb-50 col-lg-6">
            <!-- Single Progress Bar -->
            <div class="single_progress_bar">
                <p>PHP</p>
                <div id="bar1" class="barfiller">
                    <div class="tipWrap">
                        <span class="tip"></span>
                    </div>
                    <span class="fill" data-percentage="40"></span>
                </div>
            </div>

            <!-- Single Progress Bar -->
            <div class="single_progress_bar">
                <p>JavaScript</p>
                <div id="bar2" class="barfiller">
                    <div class="tipWrap">
                        <span class="tip"></span>
                    </div>
                    <span class="fill" data-percentage="90"></span>
                </div>
            </div>

            <!-- Single Progress Bar -->
            <div class="single_progress_bar">
                <p>Databases</p>
                <div id="bar3" class="barfiller">
                    <div class="tipWrap">
                        <span class="tip"></span>
                    </div>
                    <span class="fill" data-percentage="80"></span>
                </div>
            </div>

            <!-- Single Progress Bar -->
            <div class="single_progress_bar">
                <p>C#</p>
                <div id="bar4" class="barfiller">
                    <div class="tipWrap">
                        <span class="tip"></span>
                    </div>
                    <span class="fill" data-percentage="65"></span>
                </div>
            </div>
        </div>
            </div>

            <div class="col-12 col-lg-6">
                <div class="alazea-benefits-area">
                    <div class="row">
                        <!-- Single Benefits Area -->
                        <div class="col-6 col-sm-12">
                            <div ${p.slika.src}>
                                <img src="${p.slika.src}" alt="${p.slika.alt}"/>
                                <h5>${p.ime} ${p.prezime} ${p.indeks.broj}/${p.indeks.godina}</h5>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>`
    }
    $('#autor').html(html);
}
