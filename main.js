"use strict";

import readline from 'readline';
import mysql from 'mysql2/promise';
import { MongoClient } from 'mongodb'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function hacerPregunta(pregunta) {
  return new Promise((resolve) => {
    rl.question(pregunta, (respuesta) => {
      resolve(respuesta);
    });
  });
}

async function crearFicha(){
      console.log("Ingresar los datos para crear ficha\n");
      let nombre = await hacerPregunta(" \n \tNombre :");
      let apellido = await hacerPregunta("\n \tApellido :");
      let edad = await hacerPregunta("\n \tAños de edad :");
      let telefono = await hacerPregunta("\n \tTelefono :");
      let direccion = await hacerPregunta("\n \tDireccion :");
      console.clear();

      let datosValidos =  nombre.trim() !== "" && apellido.trim() !== "" && edad.trim() !== "" && telefono.trim() !== "" && direccion.trim() !== "";
      return [datosValidos,{"nombre":nombre,"apellido":apellido,"edad":parseInt(edad),"telefono":telefono,"direccion":direccion}];
}

async function mostrarFichas(listaObjetos){
      let index =0 ;
      let mostrar = true;
      while (mostrar) {
            console.clear()
            console.log("==========================================");
            console.log("Ficha ID: ",index+1);
            console.table(listaObjetos[index]);
            console.log("==========================================");
            let fichaElegida = await hacerPregunta("Ingrese la Id de la ficha que quiere SELECCIONAR, enter para ver la siguiente o X para cancelar:");

            if (fichaElegida.toLowerCase()==="x") {
                  mostrar=false;
                  return fichaElegida;  
            }
            else if ( isNaN(parseInt(fichaElegida)) || fichaElegida <= 0 || fichaElegida > listaObjetos.length ) {
                  index++;
                  if (index>=listaObjetos.length) {
                        index=0;
                  }
            }
            else {
                  mostrar=false;
                  return parseInt(fichaElegida);
            }
      }
}

async function editarFicha() {
      let atributo;
      let valor;
      let operacionValida=false;

      let atributos = ["nombre","apellido","edad","telefono","direccion"];
      let atributoEditar = await hacerPregunta(`\nOpciones para modificar \n \t1.Nombre \n \t2.Apellido \n \t3.Edad  \n \t4.Telefono \n \t5.Direccion \n \t6.Cancelar \n \tElija el numero de opcion :`);
      atributo=atributos[atributoEditar-1];

      if ( atributoEditar <= 0 || atributoEditar > 6 ||  isNaN(atributoEditar) ) {
            console.clear();
            console.log("Atributo Invalido, operacion cancelada");
            return ["", "", false];
      }
      else if(parseInt(atributoEditar) === 6){
            console.clear();
            console.log("operacion cancelada");
            return ["","",false];
      }
      else {
            let nuevoValor = await hacerPregunta("Nuevo valor: ");
            if (nuevoValor.trim() !== "") {
                  operacionValida=true;
            }else{
                  console.clear();
                  console.log("Valor invalido, operacion cancelada");
                  operacionValida=false;
            }
            valor=nuevoValor;
      }
      
      return [atributo, valor, operacionValida];
}

async function main (){
      let stringMenu1 = "\nOpciones \n \t 1. MYSQL \n \t 2. MONGODB \n \t 3. SALIR \n Elija el tipo de fichero con el que desea trabajar : ";
      
      let bucle1_fichero = true;

      const conexion = await mysql.createConnection({
            host:'localhost',
            user:'root',
            password:'',
            database:''
      });

      try {
            let borrar_tb = 'drop table if exists fichas';
            let crear_db='create database if not exists agenda';
            let usar_db='use agenda';
            let crear_tb='create table if not exists fichas( id int NOT NULL AUTO_INCREMENT PRIMARY KEY , nombre varchar(20), apellido varchar(20), edad int, telefono varchar(20), direccion varchar(50))';
            let insertar_datos = `INSERT INTO fichas (nombre, apellido, edad, telefono, direccion)     VALUES     ('Xoel', 'Vázquez', 30, '600111222', 'Rúa del Príncipe 12'),    ('Iago', 'Aspas', 36, '611222333', 'Avenida de Castrelos 45'),    ('Uxía', 'Ferro', 25, '622333444', 'Rúa de Urzaiz 110'),    ('Brais', 'Méndez', 27, '633444555', 'Gran Vía 25'),    ('Antía', 'Rodríguez', 31, '644555666', 'Rúa de Venezuela 4'),    ('Santi', 'Comesaña', 28, '655666777', 'Rúa de Sanjurjo Badía 82'),    ('Noa', 'Álvarez', 22, '666777888', 'Avenida de García Barbón 10'),    ('Mateo', 'Pereira', 45, '677888999', 'Rúa de Rosalía de Castro 3'),    ('Lois', 'Castro', 38, '688999000', 'Rúa de Pizarro 15'),    ('Sabela', 'García', 29, '699000111', 'Travesía de Vigo 201');`;

            await conexion.query(crear_db);
            await conexion.query(usar_db);
            await conexion.query(borrar_tb)
            await conexion.query(crear_tb);
            await conexion.query(insertar_datos);


      } catch (error) {
            console.log(error);
      }

      const mongo_uri = "mongodb://localhost:27017";
      const mongo_cliente = new MongoClient(mongo_uri);

      while(bucle1_fichero){
            let entrada1 = await hacerPregunta(stringMenu1);

            let bucle2_Submenu = true;
            let stringMenu2 = "\nIngrese el numero de opcion que elija \n \t1. Alta ficha \n \t2. Modificar \n \t3. Filtrar fichas \n \t4. Borrar \n \t5. Salir \n Elije :";
            let entrada2;

            console.clear();
            switch (entrada1) {

                  case "1":
                        while(bucle2_Submenu){
                              entrada2 = await hacerPregunta(stringMenu2);
                              switch (entrada2) {

                                    case "1":
                                          let [datosValidos,objeto] = await crearFicha()
                                          if (datosValidos) {
                                                let sql='insert into fichas(nombre,apellido,edad,telefono,direccion)values(?,?,?,?,?)';
                                                await conexion.execute(sql,[objeto.nombre,objeto.apellido,objeto.edad,objeto.telefono,objeto.direccion]);
                                          }
                                          break;

                                    case "2":
                                          let [resultado] = await conexion.query("select * from fichas");
                                          let id_modificar = resultado[await mostrarFichas(resultado)-1].id;
                                          let [atributo, valor, operacionValida] = await editarFicha();

                                          if ( operacionValida ) {
                                                let sql = "update fichas set ?? = ? where id = ?";
                                                await conexion.query(sql,[atributo, valor, id_modificar]);
                                          }
                                          break; 

                                    case "3":
                                          let filtros = ["nombre","apellido","telefono"];
                                          let indiceFiltro = parseInt(await hacerPregunta(`\n Opciones de filtro \n \t1. Nombre \n \t2. Apellido\n \t3. Telefono\n \t4. Cancelar\n \tElija el numero de opcion :`));

                                          if (indiceFiltro === 4) break;

                                          let buscar = await hacerPregunta("Buscar: ");
                                          if (buscar.trim() !== "") {
                                                let sql = 'select * from fichas where ?? like ?';
                                                let [datos] = await conexion.query(sql,[filtros[indiceFiltro-1],buscar]);
                                                console.table(datos);
                                          }
                                          break;
                                          
                                    case "4":
                                          let [res] = await conexion.query("select * from fichas");
                                          let fichaElegida = await mostrarFichas(res)
                                          if (typeof fichaElegida === "number"){
                                                let id_borrar = res[fichaElegida-1].id;
                                                await conexion.execute('delete from fichas where id=?',[id_borrar]);
                                          }
                                          break;

                                    case "5":
                                          bucle2_Submenu=false;
                                          break;  
                              }
                        }
                        break;

                  case "2":
                        await mongo_cliente.connect();
                        let coleccionCromos = mongo_cliente.db("agenda").collection("fichas");
                        while(bucle2_Submenu){
                              entrada2 = await hacerPregunta(stringMenu2);
                              switch (entrada2) {

                                    case "1":
                                          let [datosValidos,objeto] = await crearFicha()
                                          if (datosValidos) {
                                                await coleccionCromos.insertOne(objeto);
                                          }
                                          break;

                                    case "2":
                                          let fichas = await coleccionCromos.find({}).toArray();
                                          let id_modificar = await mostrarFichas(fichas);
                                          if (typeof id_modificar === "number") {
                                                let fichaSeleccionada = fichas[id_modificar - 1];
                                                let [atributo, valor, operacionValida] = await editarFicha();

                                                if (operacionValida) {
                                                      await coleccionCromos.updateOne(
                                                        { _id: fichaSeleccionada._id },
                                                        { $set: { [atributo]: valor } }
                                                      );
                                                }
                                          }
                                          break;

                                    case "3":
                                          let filtros = ["nombre","apellido","telefono"];
                                          let indiceFiltro = parseInt(await hacerPregunta(`\n Opciones de filtro \n \t1. Nombre \n \t2. Apellido\n \t3. Telefono\n \t4. Cancelar\n \tElija el numero de opcion :`));

                                          if (indiceFiltro === 4) break;

                                          let buscar = await hacerPregunta("Buscar: ");
                                          if (buscar.trim() !== "") {
                                                let filtro = {};
                                                filtro[filtros[indiceFiltro-1]] = buscar;
                                                let resultados = await coleccionCromos.find(filtro).toArray();
                                                console.table(resultados);
                                          }
                                          break;
                                          
                                    case "4":
                                          let todas = await coleccionCromos.find({}).toArray();
                                          let ficha = await mostrarFichas(todas);
                                          if (typeof ficha === "number") {
                                                let id_borrar = todas[ficha - 1]._id;
                                                await coleccionCromos.deleteOne({ _id: id_borrar });
                                          }
                                          break;

                                    case "5":
                                          bucle2_Submenu=false;
                                          break;  
                              }
                        }
                        break;

                  case "3":
                        console.log("Adios");
                        bucle1_fichero=false;
                        return;
            }
      }
}

main();
//mod