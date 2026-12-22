'use strict'
// Estado compartido por todos los scripts. Los nombres cortos son los más usados:
// t tiempo, run partida, p personaje, r sala actual, fx partículas, bad balas enemigas.
let t = 0
let state = 'title'
let run
let p
let r
let shots = []
let bad = []
let fx = []
let pets = []
let keys = {}
let aim = null
let held = false
let buttons = []
let cursor = 0
let shake = 0
let notice = ''
let ttl = 0
let wait = 0
let choices = []
let eventType = ''
let back = 'title'
let page = 0
let hero = 0
let hard = false
let touch = false
let sticks = {}
let memoOpen = false
