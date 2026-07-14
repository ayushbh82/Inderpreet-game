import { BIRD_SIZE, CANVAS_HEIGHT, CANVAS_WIDTH, GRAVITY, JUMP_STRENGTH, PIPE_GAP, PIPE_SPEED, PIPE_WIDTH, SPIKE_HEIGHT } from './constants';
import { SoundEngine } from './SoundEngine';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private soundEngine: SoundEngine;
  private bird = { y: CANVAS_HEIGHT / 2, velocity: 0, rotation: 0 };
  private pipes: { x: number; gapY: number }[] = [];
  private score = 0;
  private frameCount = 0;
  public state: 'start' | 'playing' | 'gameOver' = 'start';
  public onScoreUpdate: (score: number) => void;
  public onGameOver: (score: number) => void;

  constructor(canvas: HTMLCanvasElement, soundEngine: SoundEngine, onScoreUpdate: (score: number) => void, onGameOver: (score: number) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.soundEngine = soundEngine;
    this.onScoreUpdate = onScoreUpdate;
    this.onGameOver = onGameOver;
  }

  reset() {
    this.bird = { y: CANVAS_HEIGHT / 2, velocity: 0, rotation: 0 };
    this.pipes = [];
    this.score = 0;
    this.frameCount = 0;
    this.state = 'playing';
  }

  jump() {
    if (this.state === 'gameOver') return;
    if (this.state === 'start') this.reset();
    this.bird.velocity = JUMP_STRENGTH;
    this.soundEngine.playJump();
  }

  update() {
    if (this.state !== 'playing') return;

    this.bird.velocity += GRAVITY;
    this.bird.y += this.bird.velocity;
    this.bird.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, this.bird.velocity * 0.1));

    if (this.bird.y + BIRD_SIZE / 2 > CANVAS_HEIGHT - SPIKE_HEIGHT || this.bird.y - BIRD_SIZE / 2 < SPIKE_HEIGHT) {
      this.gameOver();
    }

    if (this.frameCount % 120 === 0) {
      this.pipes.push({ x: CANVAS_WIDTH, gapY: SPIKE_HEIGHT + Math.random() * (CANVAS_HEIGHT - 2 * SPIKE_HEIGHT - PIPE_GAP) });
    }

    const currentSpeed = PIPE_SPEED + Math.floor(this.score / 5) * 0.5;

    for (let i = this.pipes.length - 1; i >= 0; i--) {
      this.pipes[i].x -= currentSpeed;
      if (this.pipes[i].x < -PIPE_WIDTH) {
        this.pipes.splice(i, 1);
        this.score++;
        this.onScoreUpdate(this.score);
        this.soundEngine.playPoint();
        continue;
      }

      if (
        CANVAS_WIDTH / 2 + BIRD_SIZE / 2 > this.pipes[i].x &&
        CANVAS_WIDTH / 2 - BIRD_SIZE / 2 < this.pipes[i].x + PIPE_WIDTH &&
        (this.bird.y - BIRD_SIZE / 2 < this.pipes[i].gapY || this.bird.y + BIRD_SIZE / 2 > this.pipes[i].gapY + PIPE_GAP)
      ) {
        this.gameOver();
      }
    }
    this.frameCount++;
  }

  private gameOver() {
    this.state = 'gameOver';
    this.soundEngine.playHit();
    this.onGameOver(this.score);
  }

  draw() {
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Background
    this.ctx.fillStyle = '#0ea5e9';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Spikes
    this.ctx.fillStyle = '#334155';
    for (let x = 0; x < CANVAS_WIDTH; x += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x + 10, SPIKE_HEIGHT);
      this.ctx.lineTo(x + 20, 0);
      this.ctx.fill();

      this.ctx.beginPath();
      this.ctx.moveTo(x, CANVAS_HEIGHT);
      this.ctx.lineTo(x + 10, CANVAS_HEIGHT - SPIKE_HEIGHT);
      this.ctx.lineTo(x + 20, CANVAS_HEIGHT);
      this.ctx.fill();
    }

    // Draw Pipes
    this.ctx.fillStyle = '#4ade80';
    this.pipes.forEach(p => {
      this.ctx.fillRect(p.x, 0, PIPE_WIDTH, p.gapY);
      this.ctx.fillRect(p.x, p.gapY + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - p.gapY - PIPE_GAP);
    });

    // Draw Bird (Doraemon-inspired)
    this.ctx.save();
    this.ctx.translate(CANVAS_WIDTH / 2, this.bird.y);
    this.ctx.rotate(this.bird.rotation);
    
    // Body
    this.ctx.fillStyle = '#00A8E8';
    this.ctx.beginPath();
    this.ctx.arc(0, 0, BIRD_SIZE / 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // Belly
    this.ctx.fillStyle = '#FFF';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 5, BIRD_SIZE / 3, BIRD_SIZE / 2.5, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Saitama-inspired Face (bald hero) -> Monkey emoji
    this.ctx.font = '30px serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('🐒', 0, 0);

    this.ctx.restore();
  }
}
