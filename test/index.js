'use strict'

const { Duplex, Readable } = require('node:stream')
const test = require('ava').default
const each = require('..')

test('stream.Readable', async t => {
  const n = 100
  const input = [...Array(n).keys()]
  const readable = Readable.from(input)

  const output = []
  let ended = false

  readable.on('end', () => (ended = true))
  await each.series(readable, output.push.bind(output))

  t.true(ended)
  t.deepEqual(input, output)
})

test('stream.Duplex', async t => {
  const n = 100
  const input = [...Array(n).keys()]
  const readable = Duplex.from(input)

  const output = []
  let ended = false

  readable.on('end', () => (ended = true))
  await each.series(readable, output.push.bind(output))

  t.true(ended)
  t.deepEqual(input, output)
})

test('waits for an async handler that finishes after the stream ends', async t => {
  const input = [...Array(10).keys()]
  const output = []

  await each.series(Readable.from(input), async item => {
    await new Promise(resolve => setTimeout(resolve, 5))
    output.push(item)
  })

  t.deepEqual(input, output)
})

test('keeps concurrency when handlers are async', async t => {
  const input = [...Array(20).keys()]
  const output = []
  let running = 0
  let maxRunning = 0

  await each(
    Readable.from(input),
    async item => {
      maxRunning = Math.max(maxRunning, ++running)
      await new Promise(resolve => setTimeout(resolve, 2))
      output.push(item)
      running--
    },
    { concurrency: 3 }
  )

  t.deepEqual(output.sort((a, b) => a - b), input)
  t.true(maxRunning <= 3)
})
