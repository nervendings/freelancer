// 游戏变量
const canvas = document.getElementById('game_canvas');
const ctx = canvas.getContext('2d');
const score_display = document.getElementById('score_display');
const pause_button = document.getElementById('pause_button');
const start_menu = document.getElementById('start_menu');
const pause_screen = document.getElementById('pause_screen');
const game_over_screen = document.getElementById('game_over_screen');
const instructions_screen = document.getElementById('instructions_screen');
const start_button = document.getElementById('start_button');
const instructions_button = document.getElementById('instructions_button');
const back_button = document.getElementById('back_button');
const resume_button = document.getElementById('resume_button');
const restart_button = document.getElementById('restart_button');
const menu_button = document.getElementById('menu_button');
const retry_button = document.getElementById('retry_button');
const menu_button2 = document.getElementById('menu_button2');
const final_score = document.getElementById('final_score');
const background_effect = document.getElementById('background_effect');
const grid_background = document.getElementById('grid_background');
const music_button = document.getElementById('music_button');
const background_music = document.getElementById('background_music');
background_music.volume = 0.2;
// 音效元素
const shot_sound = document.getElementById('shot_sound');
shot_sound.volume = 1;
const big_shot_sound = document.getElementById('big_shot_sound');
big_shot_sound.volume = 1;
const crash_sound = document.getElementById('crash_sound');
crash_sound.volume = 1;
const get_bomb_sound = document.getElementById('get_bomb_sound');
get_bomb_sound.volume = 1;
const dead_sound = document.getElementById('dead_sound');
// 设置死亡音效的音量较小
dead_sound.volume = 0.5;
let user_interacted = false; // 用户是否已交互的标志
// 游戏状态变量
let game_state = 'menu'; // menu, playing, paused, game_over
let score = 0;
let keys = {};
let animation_id = null;
let charging = false;
let charge_start_time = 0;
const charge_duration = 1000; // 蓄力时间（毫秒）
// 存活时长相关变量
let game_start_time = 0;        // 游戏开始时间
let game_time = 0;              // 游戏运行时间（秒）
let best_survival_time = 0;     // 最佳存活时间
let survival_time_records = []; // 存活时间记录数组
let time_display_element = document.getElementById('time_display');
// 背景音乐控制变量
let music_enabled = false;
let charged_bullets = [];       // 大型子弹数组

// 时间暂停技能相关变量
let time_stop_ready = true;           // 时间暂停是否准备就绪
let time_stop_active = false;           // 时间暂停是否激活
let time_stop_timer = 0;                // 时间暂停持续时间计时器
let time_stop_cooldown_timer = 0;       // 时间暂停冷却计时器
const time_stop_duration = 120;          // 时间暂停持续时间（帧，约1秒）
const time_stop_cooldown = 600;         // 时间暂停冷却时间（帧，约10秒）

// 警告机制变量
let warning_active = false;
let warning_timer = 0;
let warning_duration = 180; // 警告持续时间（帧）
let screen_red_intensity = 0;
let time_stop_gray_effect = 0;
// 游戏速度增加机制变量
let game_speed_timer = 0;
let speed_increase_interval = 300; // 每300帧增加一次速度
let game_speed_increase_interval = 600; // 每10秒增加速度（600帧，假设60fps）
let speed_multiplier = 1.0;  // 速度倍数，初始为1.0
let speed_increase_amount = 0.15; // 每次增加15%的速度

let speed_increase_active = false;
let speed_increase_timer = 0;  // 速度增加提示计时器
let speed_increase_duration = 120; // 速度增加提示显示时间（帧）

// 特殊事件机制变量
let special_event_active = false;
let special_event_timer = 0;
let special_event_duration = 60; // 1秒瞄准时间（60帧）
let special_event_obstacle = null;
let special_event_circle = null;
let special_event_interval = 5000; // 5秒间隔（毫秒）
let special_event_timer_id = null;

let pause_time = 0; // 暂停时间（毫秒）

// 游戏定时器变量
let enemy_spawn_timer_id = null;
let hexagram_enemy_spawn_timer_id = null;
let obstacle_spawn_timer_id = null;
let super_enemy_spawn_timer_id = null;
let boss_spawn_timer_id = null;
let warning_timer_id = null;


// 隐藏机制：无敌模式相关变量
let invincible_mode = false;           // 无敌模式是否激活
let invincible_sequence = [];          // 按键序列记录
const invincible_code = ['KeyW', 'KeyW', 'KeyS', 'KeyS', 'KeyA', 'KeyA', 'KeyD', 'KeyD']; // wwssaadd
const normal_charge_duration = 1000;   // 正常蓄力时间
const invincible_charge_duration = 10; // 无敌模式蓄力时间

// 播放音效函数
function play_sound(sound_element) {
    // 克隆音效元素以允许重叠播放
    console.log('音效播放:', sound_element.id);
    // 如果正在播放，则重新播放
    if (!sound_element.paused) {
        sound_element.currentTime = 0;
    }
    // 尝试播放音效
    sound_element.play().catch(error => {
        console.log('音效播放失败:', error);
    });

    // // 播放结束后移除克隆元素
    // sound_clone.addEventListener('ended', () => {
    //     sound_clone.remove();
    // });
}

// 切换背景音乐
function toggle_music() {
    music_enabled = !music_enabled;

    if (music_enabled) {
        // 尝试播放音乐
        background_music.play().catch(error => {
            console.log('音乐播放失败:', error);
            music_enabled = false;
            music_button.textContent = '音乐: 关闭';
        });
        music_button.textContent = '音乐: 开启';
    } else {
        background_music.pause();
        music_button.textContent = '音乐: 关闭';
    }
}

// 玩家战机
let player = {
    x: canvas.width / 2 - 15,
    y: canvas.height - 40,
    width: 30,
    height: 30,
    speed: 5,
    color: '#4fc3f7',
    // 添加轨迹线数组
    trail: [],
    // 添加姿态属性
    tilt: 0,
    // 添加目标姿态和当前姿态，用于平滑动画
    target_tilt: 0,
    tilt_speed: 0.1
};
// 子弹数组
let bullets = [];
let first_in_game = true;
// 敌方战机数组
let enemies = [];

// 障碍物数组
let obstacles = [];

// 六芒星敌机数组
let hexagram_enemies = [];

// 超级敌人数组
let super_enemies = [];

// Boss相关变量
let boss_active = false;
let boss = null;
let boss_bullets = [];
let boss_timer = 0;
let boss_spawn_timer = 0;
let boss_spawn_interval = 30000; // 60秒间隔（毫秒）
let boss_attack_timer = 0;
let boss_attack_interval = 3000; // 3秒攻击间隔
let boss_health_bar_width = 200; // Boss血条宽度

// Boss时间限制机制
let boss_time_limit = 20; // 20秒时间限制
let boss_time_remaining = 0; // 剩余时间
let boss_time_limit_active = false; // 时间限制是否激活
let boss_time_warning_active = false; // 时间警告是否激活
let boss_time_warning_timer = 0; // 时间警告计时器

// 爆炸效果数组
let explosions = [];

// 道具数组
let power_ups = [];

// 背景星云
let stars = [];
let nebulas = [];
let sparkles = [];

// 边框外背景特效
let border_stars = [];
// 添加用户交互监听器，在用户首次交互时初始化音效系统

// 在游戏变量定义部分添加新变量
let boss_defeat_screen = document.getElementById('boss_defeat_screen');
let continue_button = document.getElementById('continue_button');
let return_menu_button = document.getElementById('return_menu_button');
let boss_defeat_score = document.getElementById('boss_defeat_score');
let boss_defeat_time = document.getElementById('boss_defeat_time');
let boss_remaining_time = document.getElementById('boss_remaining_time');
let boss_defeat_first_time = true;

// Boss被击败的逻辑
function boss_defeated() {
    // 停止时间限制
    boss_time_limit_active = false;
    boss_time_warning_active = false;

    // 创建大爆炸效果
    for (let j = 0; j < 10; j++) {
        explosions.push({
            x: boss.x + boss.width / 2 + (Math.random() - 0.5) * 50,
            y: boss.y + boss.height / 2 + (Math.random() - 0.5) * 50,
            radius: Math.random() * 20 + 10,
            alpha: 1,
            expansion_rate: Math.random() * 0.5 + 0.5,
            fade_rate: Math.random() * 0.02 + 0.01
        });
    }

    // 生成道具
    for (let j = 0; j < 3; j++) {
        spawn_power_up(boss.x + boss.width / 2, boss.y + boss.height / 2);
    }

    boss_active = false;
    boss = null;
    score += 500; // Boss击败得分
    score_display.textContent = `得分: ${score}`;

    console.log('Boss被击败！剩余时间：' + boss_time_remaining.toFixed(1) + '秒');

    // 显示Boss击败后的特殊界面
    show_boss_defeat_screen();
}

// 显示Boss击败后的特殊界面
function show_boss_defeat_screen() {
    if (!boss_defeat_first_time) return;
    boss_defeat_first_time = false;
    game_state = 'boss_defeat';

    // 更新界面显示
    boss_defeat_score.textContent = score;
    boss_defeat_time.textContent = format_time(game_time);
    boss_remaining_time.textContent = boss_time_remaining.toFixed(1);

    // 隐藏其他界面，显示Boss击败界面
    start_menu.classList.add('hidden');
    pause_screen.classList.add('hidden');
    game_over_screen.classList.add('hidden');
    boss_defeat_screen.classList.remove('hidden');

    // 停止游戏循环
    if (animation_id) {
        cancelAnimationFrame(animation_id);
        animation_id = null;
    }
}

// 继续游戏功能
function continue_game() {
    if (game_state === 'boss_defeat') {
        game_state = 'playing';
        boss_defeat_screen.classList.add('hidden');

        // 重新启动游戏循环
        if (!animation_id) {
            game_loop();
        }

        // 重新启动所有定时器
        restart_all_timers();

        console.log('继续游戏，Boss已被击败！');
    }
}

// 返回菜单功能
function return_to_menu() {
    if (game_state === 'boss_defeat') {
        game_state = 'menu';
        boss_defeat_screen.classList.add('hidden');
        start_menu.classList.remove('hidden');

        // 清理所有定时器
        clear_all_timers();

        // 重置游戏状态
        init_game();

        console.log('返回开始菜单');
    }
}


// 添加按钮事件监听器
continue_button.addEventListener('click', continue_game);
return_menu_button.addEventListener('click', return_to_menu);


// 初始化游戏
function init_game() {
    // 初始化存活时长变量
    // 注意：game_start_time 应该在 start_game() 中设置，这里只重置 game_time
    game_time = 0;
    pause_time = 0;
    // 更新存活时间显示
    if (time_display_element) {
        time_display_element.textContent = `存活时间: 00:00`;
    }
    time_stop_ready = true;           // 时间暂停是否准备就绪
    time_stop_active = false;           // 时间暂停是否激活
    time_stop_timer = 0;                // 时间暂停持续时间计时器
    time_stop_cooldown_timer = 0;       // 时间暂停冷却计时器
    time_stop_gray_effect = 0;
    // 初始化星星背景
    stars = [];
    for (let i = 0; i < 150; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3,
            speed: Math.random() * 2 + 1,
            speedx: Math.random() - 1,
            brightness: Math.random() * 0.5 + 0.5
        });
    }

    // 初始化星云
    nebulas = [];
    for (let i = 0; i < 5; i++) {
        nebulas.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 50 + 30,
            speed_x: (Math.random() - 0.5) * 0.5,
            speed_y: (Math.random() - 0.5) * 0.5,
            color: `rgba(${Math.floor(Math.random() * 100 + 155)}, ${Math.floor(Math.random() * 100 + 155)}, ${Math.floor(Math.random() * 100 + 155)}, ${Math.random() * 0.1 + 0.05})`
        });
    }

    // 初始化闪烁光点
    sparkles = [];
    for (let i = 0; i < 30; i++) {
        sparkles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1,
            brightness: Math.random(),
            pulse_speed: Math.random() * 0.05 + 0.01,
            pulse_direction: 1
        });
    }

    // 初始化边框外背景星星
    border_stars = [];
    for (let i = 0; i < 50; i++) {
        border_stars.push({
            x: Math.random() * (canvas.width + 200) - 100,
            y: Math.random() * (canvas.height + 200) - 100,
            size: Math.random() * 2,
            speed_x: (Math.random() - 0.5) * 0.5,
            speed_y: (Math.random() - 0.5) * 0.5,
            brightness: Math.random() * 0.8 + 0.2
        });
    }

    // 重置玩家位置
    player.x = canvas.width / 2 - 15;
    player.y = canvas.height - 40;
    // 重置轨迹线数组
    player.trail = [];
    // 重置姿态属性
    player.tilt = 0;
    player.target_tilt = 0;
    // 重置蓄力技能相关变量
    charging = false;
    charge_start_time = 0;

    // 重置警告机制
    warning_active = false;
    warning_timer = 0;
    screen_red_intensity = 0;

    // 重置游戏速度增加机制
    game_speed_timer = 0;
    speed_multiplier = 1.0;
    speed_increase_active = false;
    speed_increase_timer = 0;

    // 清空游戏对象
    bullets = [];
    charged_bullets = [];  // 初始化大型子弹数组
    enemies = [];
    obstacles = [];
    hexagram_enemies = [];
    super_enemies = []; // 初始化超级敌人数组
    explosions = []; // 初始化爆炸效果数组
    power_ups = []; // 初始化道具数组

    special_event_active = false;
    special_event_timer = 0;
    special_event_obstacle = null;
    special_event_circle = null;

    // 重置Boss相关变量
    boss_active = false;
    boss = null;
    boss_bullets = [];
    boss_timer = 0;
    boss_spawn_timer = 0;
    boss_attack_timer = 0;
    boss_time_remaining = 0;
    boss_time_limit_active = false;
    boss_time_warning_active = false;
    boss_time_warning_timer = 0;

    // 重置分数
    score = 0;
    score_display.textContent = '得分: 0';
    // play_sound(get_bomb_sound);
}

function init_sound_on_user_interaction() {
    if (user_interacted) return;

    user_interacted = true;
    console.log('用户已交互，初始化音效系统');

    // 预加载并初始化所有音效
    const sound_elements = [shot_sound, big_shot_sound, crash_sound, get_bomb_sound, dead_sound];
    sound_elements.forEach(sound => {
        // 尝试加载音效，但不实际播放
        const temp_sound = sound.cloneNode();
        temp_sound.volume = 0; // 静音
        temp_sound.load()
        temp_sound.play().then(() => {
            console.log('音效预加载成功:', sound.id);
            // temp_sound.pause();
            // temp_sound.remove();
        }).catch(error => {
            console.log('音效预加载失败:', sound.id, error);
        });
    });
}


// 激活警告机制
function activate_warning() {
    if (game_state !== 'playing') return;

    warning_active = true;
    warning_timer = 0;
}

// 生成大量敌人（在警告结束后调用）
function spawn_warning_wave() {
    if (game_state !== 'playing') return;

    // 生成10个普通敌人
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            if (game_state === 'playing') {
                spawn_enemy();
            }
        }, i * 300); // 每300毫秒生成一个敌人
    }

    // 生成10个六芒星追踪敌人
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            if (game_state === 'playing') {
                spawn_hexagram_enemy();
            }
        }, i * 500); // 每500毫秒生成一个六芒星敌人
    }

    // // 生成1个超级追踪敌人
    // for (let i = 0; i < 3; i++) {
    //     setTimeout(() => {
    //         if (game_state === 'playing') {
    //             spawn_super_enemy();
    //         }
    //     }, i * 700); // 每700毫秒生成一个超级敌人
    // }
}

// 绘制警告文本
function draw_warning() {
    if (!warning_active || screen_red_intensity <= 0) return;

    // 保存当前绘图状态
    ctx.save();

    // 设置文本样式
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 计算闪烁效果
    const blink = Math.sin(warning_timer * 0.3) * 0.5 + 0.5;

    // 设置文本颜色（带闪烁效果）
    ctx.fillStyle = `rgba(255, 50, 50, ${0.8 + blink * 0.2})`;

    // 绘制警告文本
    ctx.fillText('一大波敌人将要靠近', canvas.width / 2, canvas.height / 2);

    // 绘制辅助文本
    ctx.font = '24px Arial';
    ctx.fillStyle = `rgba(255, 150, 150, ${0.7 + blink * 0.3})`;
    ctx.fillText('准备战斗!', canvas.width / 2, canvas.height / 2 + 50);

    // 恢复绘图状态
    ctx.restore();
}

// 生成敌方战机
function spawn_enemy() {
    if (game_state !== 'playing') return;

    enemies.push({
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        speed: Math.random() * 1 + 2,
        color: '#f44336',
        // 添加脉冲效果
        pulse_phase: Math.random() * Math.PI * 2
    });
}


// 绘制六芒星
function draw_hexagram(enemy) {
    // 计算脉冲效果
    const pulse = Math.sin(enemy.pulse_phase) * 0.2 + 1;
    ctx.save();
    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
    ctx.rotate(enemy.rotation);

    // 六芒星由两个正三角形组成
    const radius = enemy.width / 2 * pulse;

    // 第一个三角形（向上）
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = enemy.color;
    ctx.globalAlpha = 0.85;
    ctx.fill();

    // 第二个三角形（向下，旋转180度）
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2 + Math.PI;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = enemy.color;
    ctx.globalAlpha = 0.7;
    ctx.fill();

    // 绘制中心亮点
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6f6';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // 绘制脉冲光晕
    ctx.strokeStyle = `rgba(255, 127, 127, ${0.5 * (pulse - 1) * 5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}
// function draw_hexagram(enemy) {
//     // 计算脉冲效果
//     const pulse = Math.sin(enemy.pulse_phase) * 0.2 + 1;

//     // 保存当前绘图状态
//     ctx.save();

//     // 移动到六芒星中心
//     ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

//     // 绘制第一个三角形（向上）
//     ctx.fillStyle = enemy.color;
//     ctx.beginPath();
//     ctx.moveTo(0, -enemy.height / 2 * pulse);
//     ctx.lineTo(-enemy.width / 2 * pulse, enemy.height / 2 * pulse);
//     ctx.lineTo(enemy.width / 2 * pulse, enemy.height / 2 * pulse);
//     ctx.closePath();
//     ctx.fill();

//     // 绘制第二个三角形（向下）
//     ctx.beginPath();
//     ctx.moveTo(0, enemy.height / 2 * pulse);
//     ctx.lineTo(-enemy.width / 2 * pulse, -enemy.height / 2 * pulse);
//     ctx.lineTo(enemy.width / 2 * pulse, -enemy.height / 2 * pulse);
//     ctx.closePath();
//     ctx.fill();
//     // 绘制脉冲效果
//     ctx.strokeStyle = `rgba(255, 127, 127, ${0.5 * (pulse - 1) * 5})`;
//     ctx.lineWidth = 2;
//     ctx.beginPath();
//     ctx.arc(0, 0, enemy.width / 2 * pulse, 0, Math.PI * 2);
//     ctx.stroke();

//     // 恢复绘图状态
//     ctx.restore();
// }

// 生成障碍物
function spawn_obstacle() {
    if (game_state !== 'playing') return;
    if (obstacles.length >= 3) return;
    obstacles.push({
        x: Math.random() * (canvas.width - 50),
        y: -50,
        width: 50,
        height: 50,
        speed: Math.random() * 1 + 2.5,
        color: '#b39d7eff',
        rotation: 0,
        rotation_speed: (Math.random() - 0.5) * 0.1
    });
}



// 添加事件监听器以捕获用户交互
document.addEventListener('click', init_sound_on_user_interaction, { once: true });
document.addEventListener('keydown', init_sound_on_user_interaction, { once: true });
document.addEventListener('touchstart', init_sound_on_user_interaction, { once: true });

// 绘制无敌模式效果
function draw_invincible_effect() {
    if (!invincible_mode) return;

    // 保存当前绘图状态
    ctx.save();

    // 绘制金色光环效果
    const pulse = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
    ctx.strokeStyle = `rgba(255, 215, 0, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width * 0.8, 0, Math.PI * 2);
    ctx.stroke();

    // 绘制无敌模式文字提示
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(255, 215, 0, ${pulse})`;
    ctx.fillText('超级模式', player.x + player.width / 2, player.y - 20);

    ctx.restore();
}
// 发射子弹
function shoot_bullet() {
    if (game_state !== 'playing' || time_stop_active) return;

    bullets.push({
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 15,
        speed: 8,
        color: '#4fc3f7',
        // 添加拖尾效果
        trail: []
    });

    // 播放普通子弹音效
    play_sound(shot_sound);
}
// 发射大型子弹
function shoot_charged_bullet() {
    if (game_state !== 'playing' || time_stop_active) return;

    charged_bullets.push({
        x: player.x + player.width / 2 - 10,
        y: player.y,
        width: 80,
        height: 30,
        speed: 10,
        color: '#22ffaeff',  // 橙红色
        // 添加拖尾效果
        trail: []
    });

    // 播放超级子弹音效
    play_sound(big_shot_sound);
}

// 游戏结束
function game_over() {
    // 检查时间暂停技能是否就绪，如果就绪则自动触发
    if (time_stop_ready && game_state === 'playing') {
        if (boss_active && boss_remaining_time <= 0) {
        } else {
            console.log('死亡时自动触发时间暂停技能');
            activate_time_stop();
            return; // 不执行真正的游戏结束逻辑
        }
    }

    if (game_state === 'game_over') return;

    game_state = 'game_over';
    final_score.textContent = score;

    // 显示生存时间
    const final_time_element = document.getElementById('final_time');
    if (final_time_element) {
        final_time_element.textContent = format_time(game_time);
    }

    // 记录存活时间
    record_survival_time(game_time);

    // 检查并更新最佳成绩
    check_and_update_best_scores();

    // 停止所有动画
    if (animation_id) {
        cancelAnimationFrame(animation_id);
        animation_id = null;
    }

    // 播放死亡音效
    play_sound(dead_sound);

    // 显示游戏结束界面
    game_over_screen.classList.remove('hidden');
    final_score.textContent = `最终得分: ${score}`;

    // 如果是因为Boss时间限制失败，显示特殊消息
    if (boss_active && boss_time_limit_active && boss_time_remaining <= 0) {
        final_score.textContent = `最终得分: ${score} (Boss时间耗尽失败)`;
        console.log('游戏结束原因：Boss时间限制耗尽');
    }
    // 取消动画帧
    if (animation_id) {
        cancelAnimationFrame(animation_id);
        animation_id = null;
    }

}

// 清理所有定时器
function clear_all_timers() {
    // 清理敌人生成定时器
    if (enemy_spawn_timer_id) {
        clearInterval(enemy_spawn_timer_id);
        enemy_spawn_timer_id = null;
    }
    if (hexagram_enemy_spawn_timer_id) {
        clearInterval(hexagram_enemy_spawn_timer_id);
        hexagram_enemy_spawn_timer_id = null;
    }
    if (obstacle_spawn_timer_id) {
        clearInterval(obstacle_spawn_timer_id);
        obstacle_spawn_timer_id = null;
    }
    if (super_enemy_spawn_timer_id) {
        clearInterval(super_enemy_spawn_timer_id);
        super_enemy_spawn_timer_id = null;
    }

    // 清理Boss生成定时器
    if (boss_spawn_timer_id) {
        clearInterval(boss_spawn_timer_id);
        boss_spawn_timer_id = null;
    }

    // 清理警告定时器
    if (warning_timer_id) {
        clearInterval(warning_timer_id);
        warning_timer_id = null;
    }

    // 清理特殊事件定时器
    if (special_event_timer_id) {
        clearInterval(special_event_timer_id);
        special_event_timer_id = null;
    }

    // 重置Boss计时器
    boss_spawn_timer = 0;

}

// 格式化时间显示（分钟:秒）
function format_time(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining_seconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remaining_seconds.toString().padStart(2, '0')}`;
}

// 记录存活时间
function record_survival_time(survival_time) {
    // 添加到记录数组
    survival_time_records.push({
        time: survival_time,
        score: score,
        date: new Date().toLocaleString()
    });

    // 只保留最近10条记录
    if (survival_time_records.length > 10) {
        survival_time_records.shift();
    }

    // // 更新最佳存活时间
    // if (survival_time > best_survival_time) {
    //     best_survival_time = survival_time;
    //     console.log(`新的最佳存活时间: ${format_time(best_survival_time)}`);
    // }

    // 保存到本地存储
    save_survival_records();
}

// 保存存活时间记录到本地存储
function save_survival_records() {
    try {
        localStorage.setItem('survival_time_records', JSON.stringify(survival_time_records));
        localStorage.setItem('best_survival_time', best_survival_time.toString());
    } catch (error) {
        console.log('保存存活时间记录失败:', error);
    }
}

// 从本地存储加载存活时间记录
function load_survival_records() {
    try {
        const records = localStorage.getItem('survival_time_records');
        const best_time = localStorage.getItem('best_survival_time');

        if (records) {
            survival_time_records = JSON.parse(records);
        }

        if (best_time) {
            best_survival_time = parseInt(best_time);
        }
    } catch (error) {
        console.log('加载存活时间记录失败:', error);
    }
}

// 检查并更新最佳成绩
function check_and_update_best_scores() {
    // 检查并更新最佳得分
    let best_score = parseInt(localStorage.getItem('best_score') || '0');
    // if (score > best_score) {
    //     best_score = score;
    //     localStorage.setItem('best_score', best_score.toString());
    //     console.log(`新的最佳得分: ${best_score}`);
    // }

    // 检查并更新最佳存活时间
    let best_survival_time = parseInt(localStorage.getItem('best_survival_time') || '0');
    // if (game_time > best_survival_time) {
    //     best_survival_time = game_time;
    //     localStorage.setItem('best_survival_time', best_survival_time.toString());
    //     console.log(`新的最佳存活时间: ${format_time(best_survival_time)}`);
    // }

    // 更新游戏结束界面的显示
    update_best_scores_display(best_score, best_survival_time);
}


function draw_player_circles() {
    const player_center_x = player.x + player.width / 2;
    const player_center_y = player.y + player.height / 2;

    // 绘制蓄力圆环（内圈）
    if (charging) {
        const charge_time = Date.now() - charge_start_time;
        const current_charge_duration = invincible_mode ? invincible_charge_duration : normal_charge_duration;
        const charge_ratio = Math.min(1, charge_time / current_charge_duration);

        ctx.save();
        ctx.beginPath();
        ctx.arc(player_center_x, player_center_y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge_ratio);
        ctx.strokeStyle = charge_ratio >= 1 ? '#4caf50' : '#ff9800';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }

    // 绘制时间暂停冷却圆环（中圈）
    if (!time_stop_ready) {
        const cooldown_ratio = time_stop_cooldown_timer / time_stop_cooldown;

        ctx.save();
        ctx.beginPath();
        ctx.arc(player_center_x, player_center_y, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cooldown_ratio);
        ctx.strokeStyle = '#2196f3';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }

    // 绘制时间暂停持续时间圆环（外圈）
    if (time_stop_active) {
        const duration_ratio = time_stop_timer / time_stop_duration;

        ctx.save();
        ctx.beginPath();
        ctx.arc(player_center_x, player_center_y, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - duration_ratio));
        ctx.strokeStyle = '#9c27b0';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }
}

// 更新最佳成绩显示
function update_best_scores_display(best_score, best_survival_time) {
    // 更新最佳得分显示
    // const best_score_element = document.getElementById('best_score');
    // if (best_score_element) {
    //     best_score_element.textContent = best_score;
    // }

    // // 更新最佳存活时间显示
    // const best_time_element = document.getElementById('best_time');
    // if (best_time_element) {
    //     best_time_element.textContent = format_time(best_survival_time);
    // }

    // // 更新游戏结束界面的最终得分显示，包含最佳成绩信息
    // const final_score_element = document.getElementById('final_score');
    // if (final_score_element) {
    //     let final_score_text = score.toString();

    //     // 如果创造了新的最佳成绩，添加特殊标记
    //     if (score > parseInt(localStorage.getItem('best_score') || '0')) {
    //         final_score_text += ' 🏆新纪录!';
    //     }

    //     final_score_element.textContent = final_score_text;
    // }
}

// 激活时间暂停技能
function activate_time_stop() {
    if (!time_stop_ready || game_state !== 'playing') return;

    time_stop_active = true;
    time_stop_timer = 0;
    time_stop_ready = false;
    time_stop_cooldown_timer = 0;  // 重置冷却计时器
    time_stop_gray_effect = 0;
    player.speed = 10;

    // 播放时间暂停音效
    const time_stop_sound = document.getElementById('time_stop_sound');
    if (time_stop_sound) {
        time_stop_sound.currentTime = 0; // 重置音效到开始
        time_stop_sound.play().catch(e => console.log('时间暂停音效播放失败:', e));
    }

    console.log('时间暂停技能激活！');
}

// 更新时间暂停技能状态
function update_time_stop() {
    // 更新时间暂停效果
    if (time_stop_active) {
        time_stop_timer++;

        // 淡入灰色效果（前15帧）
        if (time_stop_timer <= time_stop_duration / 4) {
            time_stop_gray_effect = time_stop_timer / 15;
        }
        // 保持灰色效果（中间30帧）
        else if (time_stop_timer <= time_stop_duration / 4 * 3) {
            time_stop_gray_effect = 1;
        }
        // 淡出灰色效果（后15帧）
        else if (time_stop_timer <= time_stop_duration / 4 * 5) {
            time_stop_gray_effect = (time_stop_duration / 4 * 5 - time_stop_timer) / 15;
        }

        // 时间暂停结束
        if (time_stop_timer >= time_stop_duration) {
            time_stop_active = false;
            time_stop_gray_effect = 0;
            player.speed = 5; // 恢复正常速度
            console.log('时间暂停技能结束');
        }
    }

    // 更新冷却时间
    if (!time_stop_ready) {
        time_stop_cooldown_timer++;
        if (time_stop_cooldown_timer >= time_stop_cooldown) {
            time_stop_ready = true;
            time_stop_cooldown_timer = 0;  // 重置冷却计时器
            console.log('时间暂停技能冷却完成！');
        }
    }
}

// 绘制时间暂停技能效果
function draw_time_stop_effect() {
    if (time_stop_gray_effect <= 0) return;

    ctx.save();

    // 创建灰色覆盖层
    ctx.fillStyle = `rgba(128, 128, 128, ${time_stop_gray_effect * 0.3})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 添加时间暂停文字提示
    if (time_stop_active) {
        ctx.fillStyle = `rgba(255, 255, 255, ${time_stop_gray_effect})`;
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('时间暂停！', canvas.width / 2, canvas.height / 2 - 50);

        // 显示剩余时间
        const remaining_time = (time_stop_duration - time_stop_timer) / 60;
        ctx.font = '18px Arial';
        ctx.fillText(`剩余时间: ${remaining_time.toFixed(1)}秒`, canvas.width / 2, canvas.height / 2 - 20);
    }

    ctx.restore();
}

// 绘制技能冷却状态显示
function draw_skill_cooldown() {
    const skill_x = 30;
    const skill_y = canvas.height - 60;
    const skill_width = 50;
    const skill_height = 50;
    // 绘制技能图标背景
    ctx.fillStyle = time_stop_cooldown_timer > 0 ? '#666' : '#4CAF50';
    ctx.fillRect(skill_x, skill_y, skill_width, skill_height);

    // 绘制技能图标（时钟图标）
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(skill_x + skill_width / 2, skill_y + skill_height / 2, skill_width / 3, 0, Math.PI * 2);
    ctx.stroke();

    // 绘制时钟指针
    ctx.beginPath();
    ctx.moveTo(skill_x + skill_width / 2, skill_y + skill_height / 2);
    ctx.lineTo(skill_x + skill_width / 2, skill_y + skill_height / 2 - skill_width / 4);
    ctx.stroke();

    // 如果技能在冷却中，显示冷却进度
    if (time_stop_cooldown_timer > 0) {
        const cooldown_percentage = time_stop_cooldown_timer / 600; // 10秒冷却时间

        // 绘制冷却覆盖层
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(skill_x, skill_y + skill_height * (1 - cooldown_percentage), skill_width, skill_height * cooldown_percentage);

        // 显示冷却时间
        ctx.fillStyle = '#FFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.ceil(time_stop_cooldown_timer / 60), skill_x + skill_width / 2, skill_y + skill_height / 2);
    }
}


// 在页面加载时加载存活时间记录
window.addEventListener('load', function () {
    load_survival_records();

    // 初始化最佳成绩显示
    const best_score = parseInt(localStorage.getItem('best_score') || '0');
    const best_survival_time = parseInt(localStorage.getItem('best_survival_time') || '0');
    update_best_scores_display(best_score, best_survival_time);
});

// 在暂停和继续游戏时处理存活时间
function pause_game() {
    if (game_state === 'playing') {
        game_state = 'paused';
        pause_screen.classList.remove('hidden');

        // 保存暂停时的时间点
        pause_time = Date.now();
        // 清理特殊事件定时器
        if (special_event_timer_id) {
            clearInterval(special_event_timer_id);
            special_event_timer_id = null;
        }

        // 只取消动画帧
        if (animation_id) {
            cancelAnimationFrame(animation_id);
            animation_id = null;
        }
    }
}


function pause_game() {
    if (game_state === 'playing') {
        game_state = 'paused';
        pause_screen.classList.remove('hidden');

        // 保存暂停时的时间点
        pause_time = Date.now();

        // 清理所有定时器
        clear_all_timers();

        // 只取消动画帧
        if (animation_id) {
            cancelAnimationFrame(animation_id);
            animation_id = null;
        }
    }
}

// 继续游戏
function resume_game() {
    if (game_state === 'paused') {
        game_state = 'playing';
        pause_screen.classList.add('hidden');

        // 调整游戏开始时间，补偿暂停的时间
        if (pause_time > 0) {
            const pause_duration = Date.now() - pause_time;
            game_start_time += pause_duration;
            pause_time = 0;
        }

        // 重新启动所有定时器
        restart_all_timers();

        // 重新启动游戏循环
        if (!animation_id) {
            game_loop();
        }
    }
}

// 重新开始游戏
function restart_game() {
    // 确保取消所有动画帧和定时器
    if (animation_id) {
        cancelAnimationFrame(animation_id);
        animation_id = null;
    }

    start_game();
}



// 重新启动所有定时器
function restart_all_timers() {
    clear_all_timers();
    // 开始生成敌机和障碍物（保存定时器引用）
    enemy_spawn_timer_id = setInterval(spawn_enemy, 1500);
    hexagram_enemy_spawn_timer_id = setInterval(spawn_hexagram_enemy, 3000); // 每3秒生成一个六芒星敌人
    obstacle_spawn_timer_id = setInterval(spawn_obstacle, 5000);
    super_enemy_spawn_timer_id = setInterval(spawn_super_enemy, 8000); // 每8秒生成一个超级敌人

    // 添加Boss生成定时器（每30秒）
    boss_spawn_timer_id = setInterval(() => {
        if (game_state === 'playing' && !boss_active) {
            spawn_boss();
            boss_spawn_timer = 0;
        }
    }, 30000);

    // 添加警告机制定时器（每20秒）
    warning_timer_id = setInterval(activate_warning, 20000);

    // 添加特殊事件定时器（每5秒）
    special_event_timer_id = setInterval(activate_special_event, special_event_interval);
}


// 清空全场敌人和障碍物
function clear_all_enemies_and_obstacles() {
    // 清空所有敌人
    enemies.length = 0;
    hexagram_enemies.length = 0;
    super_enemies.length = 0;

    // 清空所有障碍物
    obstacles.length = 0;

    // 创建一个大的爆炸效果来表示清空效果
    explosions.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: 50,
        alpha: 1,
        expansion_rate: 1.5,
        fade_rate: 0.01
    });

    // 播放获取道具音效
    play_sound(get_bomb_sound);
}

// 更新警告机制
function update_warning() {
    if (!warning_active) return;
    warning_timer++;

    // 计算屏幕变红的强度（从0到1）
    if (warning_timer < warning_duration / 2) {
        // 前半段时间逐渐变红
        screen_red_intensity = warning_timer / (warning_duration / 2);
    } else {
        // 后半段时间逐渐恢复正常
        screen_red_intensity = (warning_duration - warning_timer) / (warning_duration / 2);
    }

    // 如果警告时间结束，重置状态并生成大量敌人
    if (warning_timer >= warning_duration) {
        warning_active = false;
        screen_red_intensity = 0;
        // 警告结束后生成一大波敌人
        spawn_warning_wave();
    }
}




// 生成六芒星敌机
function spawn_hexagram_enemy() {
    if (game_state !== 'playing') return;

    // 从屏幕斜上方1/3附近随机位置进入
    const spawn_x = canvas.width / 3 + Math.random() * (canvas.width / 3);

    hexagram_enemies.push({
        x: spawn_x,
        y: -40,
        width: 40,
        height: 40,
        speed: Math.random() * 1 + 1.5,
        color: '#ff7f7f', // 浅红色
        // 添加跟踪玩家的属性
        tracking_timer: 0,
        rotation: 0,
        max_tracking_time: 600, // 跟踪180帧后自爆
        // 添加脉冲效果
        pulse_phase: Math.random() * Math.PI * 2
    });
}


// 绘制速度增加提示文本
function draw_speed_increase() {
    if (!speed_increase_active || speed_increase_timer <= 0) return;

    // 保存当前绘图状态
    ctx.save();

    // 设置文本样式
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 计算闪烁效果
    const blink = Math.sin(speed_increase_timer * 0.3) * 0.3 + 0.7;

    // 设置文本颜色（带闪烁效果）
    ctx.fillStyle = `rgba(255, 215, 0, ${0.8 + blink * 0.2})`;

    // 绘制速度增加提示文本
    ctx.fillText('时空扭曲加剧！', canvas.width / 2, canvas.height / 2 - 30);

    // 绘制当前速度倍数
    ctx.font = '20px Arial';
    ctx.fillStyle = `rgba(255, 255, 255, ${0.7 + blink * 0.3})`;
    ctx.fillText(`当前速度：${speed_multiplier.toFixed(2)}x`, canvas.width / 2, canvas.height / 2 + 10);

    // 恢复绘图状态
    ctx.restore();
}

// 键盘事件监听
document.addEventListener('keydown', function (e) {
    keys[e.code] = true;

    // 隐藏机制：无敌模式按键序列检测
    if (!invincible_mode) {
        invincible_sequence.push(e.code);

        // 保持序列长度不超过无敌代码长度
        if (invincible_sequence.length > invincible_code.length) {
            invincible_sequence.shift();
        }

        // 检查是否匹配无敌代码
        if (invincible_sequence.length === invincible_code.length) {
            let match = true;
            for (let i = 0; i < invincible_code.length; i++) {
                if (invincible_sequence[i] !== invincible_code[i]) {
                    match = false;
                    break;
                }
            }

            if (match) {
                invincible_mode = true;
                invincible_sequence = []; // 清空序列
                console.log('无敌模式激活！');

                // 播放激活音效（如果有的话）
                // play_sound(invincible_sound);
            }
        }
    }

    // 空格键处理（蓄力技能）
    if (e.code === 'Space') {
        // 如果游戏正在进行且时间暂停未激活
        if (game_state === 'playing' && !time_stop_active) {
            // 如果未在蓄力状态
            if (!charging) {
                // 发射普通子弹
                shoot_bullet();
                // 开始蓄力
                charging = true;
                charge_start_time = Date.now();
            }
            // 如果已经在蓄力，则不执行任何操作
        }
        e.preventDefault(); // 防止页面滚动
    }

    // Q键处理（时间暂停技能）
    if (e.code === 'KeyQ') {
        // 如果游戏正在进行且时间暂停技能不在冷却中
        if (game_state === 'playing' && !time_stop_active && time_stop_ready) {
            activate_time_stop();
        }
        e.preventDefault(); // 防止页面滚动
    }

    // ESC键暂停/继续
    if (e.code === 'Escape') {
        if (game_state === 'playing') {
            pause_game();
        } else if (game_state === 'paused') {
            resume_game();
        }
    }
    // P键暂停/继续
    if (e.code === 'KeyP') {
        if (game_state === 'playing') {
            pause_game();
        } else if (game_state === 'paused') {
            resume_game();
        }
    }
});

document.addEventListener('keyup', function (e) {
    keys[e.code] = false;

    // 空格键释放（发射蓄力子弹）
    if (e.code === 'Space') {
        // 如果游戏正在进行且正在蓄力，且时间暂停未激活
        if (game_state === 'playing' && charging && !time_stop_active) {
            const charge_time = Date.now() - charge_start_time;
            // 根据是否无敌模式选择蓄力时间
            const current_charge_duration = invincible_mode ? invincible_charge_duration : normal_charge_duration;

            // 如果蓄力时间达到要求，则发射大型子弹
            if (charge_time >= current_charge_duration) {
                shoot_charged_bullet();
            }
            // 重置蓄力状态
            charging = false;
        }
    }
});
// 绘制警告文本
function draw_warning() {
    if (!warning_active || screen_red_intensity <= 0) return;

    // 保存当前绘图状态
    ctx.save();

    // 设置文本样式
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 计算闪烁效果
    const blink = Math.sin(warning_timer * 0.3) * 0.5 + 0.5;

    // 设置文本颜色（带闪烁效果）
    ctx.fillStyle = `rgba(255, 50, 50, ${0.8 + blink * 0.2})`;

    // 绘制警告文本
    ctx.fillText('一大波敌人将要靠近', canvas.width / 2, canvas.height / 2);

    // 绘制辅助文本
    ctx.font = '24px Arial';
    ctx.fillStyle = `rgba(255, 150, 150, ${0.7 + blink * 0.3})`;
    ctx.fillText('准备战斗!', canvas.width / 2, canvas.height / 2 + 50);

    // 恢复绘图状态
    ctx.restore();
}

function draw_boss() {
    if (!boss_active || !boss) return;

    // 计算脉冲效果
    const pulse = Math.sin(boss.pulse_phase) * 0.2 + 1;

    // 计算六芒星膨胀效果（基于攻击模式）
    const hexagram_pulse = Math.sin(boss.pulse_phase * 2) * 0.3 + 1;

    // 保存当前绘图状态
    ctx.save();

    // 移动到Boss中心
    ctx.translate(boss.x + boss.width / 2, boss.y + boss.height / 2);

    // 根据攻击模式改变颜色
    let boss_color = boss.color;
    if (boss.is_charging) {
        boss_color = '#ff0000'; // 冲锋时变红色
    } else if (boss.attack_mode === 'shoot') {
        boss_color = '#ffff00'; // 射击时变黄色
    }

    // 绘制Boss主体（球形）
    ctx.fillStyle = boss_color;
    ctx.beginPath();
    ctx.arc(0, 0, boss.width / 2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 绘制膨胀缩回的六芒星
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();

    // 外六边形
    const outer_radius = boss.width / 2 * hexagram_pulse;
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const x = Math.cos(angle) * outer_radius;
        const y = Math.sin(angle) * outer_radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.stroke();

    // 内六边形（旋转30度形成六芒星）
    ctx.beginPath();
    const inner_radius = boss.width / 2 * hexagram_pulse * 0.6;
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const x = Math.cos(angle) * inner_radius;
        const y = Math.sin(angle) * inner_radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.stroke();

    // 绘制Boss核心（圆形）
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, boss.width / 6 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 绘制脉冲效果光晕
    ctx.strokeStyle = `rgba(255, 87, 34, ${0.5 * (pulse - 1) * 5})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, boss.width / 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // 恢复绘图状态
    ctx.restore();

    // 绘制Boss血条
    draw_boss_health_bar();
}

// 绘制Boss血条
function draw_boss_health_bar() {
    if (!boss_active || !boss) return;

    const health_ratio = boss.health / boss.max_health;
    const bar_width = boss_health_bar_width;
    const bar_height = 10;
    const bar_x = canvas.width / 2 - bar_width / 2;
    const bar_y = 20;

    // 绘制血条背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(bar_x, bar_y, bar_width, bar_height);

    // 绘制血条
    if (health_ratio > 0.6) {
        ctx.fillStyle = '#4caf50'; // 绿色
    } else if (health_ratio > 0.3) {
        ctx.fillStyle = '#ff9800'; // 橙色
    } else {
        ctx.fillStyle = '#f44336'; // 红色
    }
    ctx.fillRect(bar_x, bar_y, bar_width * health_ratio, bar_height);

    // 绘制血条边框
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bar_x, bar_y, bar_width, bar_height);

    // 绘制生命值文本
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Boss生命值: ${boss.health}/${boss.max_health}`, canvas.width / 2, bar_y - 5);

    // 绘制时间限制
    if (boss_time_limit_active) {
        const time_bar_y = bar_y + 25;
        const time_bar_width = bar_width;

        // 绘制时间条背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(bar_x, time_bar_y, time_bar_width, bar_height);

        // 绘制时间条
        const time_ratio = boss_time_remaining / boss_time_limit;
        if (time_ratio > 0.25) {
            ctx.fillStyle = '#2196f3'; // 蓝色
        } else {
            // 最后5秒闪烁效果
            const blink = Math.sin(boss_time_warning_timer * 0.2) > 0;
            ctx.fillStyle = blink ? '#f44336' : '#ff9800'; // 红色/橙色闪烁
        }
        ctx.fillRect(bar_x, time_bar_y, time_bar_width * time_ratio, bar_height);

        // 绘制时间条边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(bar_x, time_bar_y, time_bar_width, bar_height);

        // 绘制时间文本
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`剩余时间: ${boss_time_remaining.toFixed(1)}秒`, canvas.width / 2, time_bar_y - 5);

        // 绘制警告文本（最后5秒）
        if (boss_time_remaining <= 5) {
            ctx.fillStyle = '#f44336';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('警告：时间不足！', canvas.width / 2, time_bar_y + 25);
        }
    }
}

// 绘制Boss子弹
function draw_boss_bullet(bullet) {
    ctx.fillStyle = bullet.color;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2);
    ctx.fill();

    // 绘制子弹光晕
    ctx.strokeStyle = 'rgba(247, 204, 30, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2);
    ctx.stroke();
}

// 绘制敌人
function draw_enemy(enemy) {
    // 计算脉冲效果
    const pulse = Math.sin(enemy.pulse_phase) * 0.2 + 1;

    // 保存当前绘图状态
    ctx.save();

    // 移动到敌人中心
    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

    // 绘制正三角形（普通敌人）
    ctx.fillStyle = enemy.color;
    ctx.beginPath();

    // 正三角形的三个顶点
    const radius = enemy.width / 2 * pulse;
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2; // 从顶部开始
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.fill();

    // 绘制内部细节（小三角形）
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    const inner_radius = radius * 0.5;
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * inner_radius;
        const y = Math.sin(angle) * inner_radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.fill();

    // 绘制脉冲效果光晕
    ctx.strokeStyle = `rgba(244, 67, 54, ${0.5 * (pulse - 1) * 5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 恢复绘图状态
    ctx.restore();
}

function draw_super_enemy(enemy) {
    // 计算脉冲效果
    const pulse = Math.sin(enemy.pulse_phase) * 0.3 + 1;
    ctx.save();
    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
    ctx.rotate(enemy.rotation);

    // 绘制六角星（两个重叠的三角形）
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    // 第一个三角形（向上）
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * enemy.width / 2 * pulse;
        const y = Math.sin(angle) * enemy.height / 2 * pulse;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // 第二个三角形（向下）
    // ctx.fillStyle = '#ff9800';
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2 + Math.PI;
        const x = Math.cos(angle) * enemy.width / 2 * pulse * 0.85;
        const y = Math.sin(angle) * enemy.height / 2 * pulse * 0.85;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // 绘制中心亮点
    ctx.fillStyle = '#f9a3a3ff';
    ctx.beginPath();
    ctx.arc(0, 0, enemy.width * 0.18 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 绘制脉冲效果光晕
    ctx.strokeStyle = `rgba(156, 39, 176, ${0.7 * (pulse - 1) * 3})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.width / 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}
// function draw_super_enemy(enemy) {
//     // 计算脉冲效果
//     const pulse = Math.sin(enemy.pulse_phase) * 0.3 + 1;

//     // 保存当前绘图状态
//     ctx.save();

//     // 移动到超级敌人中心
//     ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

//     // 绘制正六边形（活跃孢子）
//     ctx.fillStyle = enemy.color;
//     ctx.beginPath();

//     // 正六边形的六个顶点
//     const radius = enemy.width / 2 * pulse;
//     for (let i = 0; i < 6; i++) {
//         const angle = (i / 6) * Math.PI * 2 - Math.PI / 6; // 旋转30度使一个顶点朝上
//         const x = Math.cos(angle) * radius;
//         const y = Math.sin(angle) * radius;
//         if (i === 0) {
//             ctx.moveTo(x, y);
//         } else {
//             ctx.lineTo(x, y);
//         }
//     }
//     ctx.closePath();
//     ctx.fill();

//     // 绘制内部六边形
//     ctx.fillStyle = '#ff9800';
//     ctx.beginPath();
//     inner_radius = radius * 0.7;
//     for (let i = 0; i < 6; i++) {
//         const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
//         const x = Math.cos(angle) * inner_radius;
//         const y = Math.sin(angle) * inner_radius;
//         if (i === 0) {
//             ctx.moveTo(x, y);
//         } else {
//             ctx.lineTo(x, y);
//         }
//     }

//     // 绘制内部六边形
//     ctx.fillStyle = '#f9c8a3ff';
//     ctx.beginPath();
//     inner_radius = radius * 0.4;
//     for (let i = 0; i < 6; i++) {
//         const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
//         const x = Math.cos(angle) * inner_radius;
//         const y = Math.sin(angle) * inner_radius;
//         if (i === 0) {
//             ctx.moveTo(x, y);
//         } else {
//             ctx.lineTo(x, y);
//         }
//     }
//     ctx.closePath();
//     ctx.fill();

//     // 绘制脉冲效果光晕
//     ctx.strokeStyle = `rgba(156, 39, 176, ${0.7 * (pulse - 1) * 3})`;
//     ctx.lineWidth = 3;
//     ctx.beginPath();
//     ctx.arc(0, 0, radius, 0, Math.PI * 2);
//     ctx.stroke();

//     // 恢复绘图状态
//     ctx.restore();
// }

// 生成超级敌人
function spawn_super_enemy() {
    if (game_state !== 'playing') return;
    super_enemies.push({
        x: Math.random() * (canvas.width - 50),
        y: -50,
        width: 50,
        height: 50,
        speed: Math.random() * 1 + 2.5,
        color: '#9c27b0', // 紫色
        // 添加更强的跟踪属性
        tracking_timer: 0,
        rotation: 0,
        max_tracking_time: 2000, // 跟踪更长时间
        // 添加脉冲效果
        pulse_phase: Math.random() * Math.PI * 2 + 2,
        // 添加生命值
        life: 5
    });
}

// 生成障碍物
function spawn_obstacle() {
    if (game_state !== 'playing') return;
    if (obstacles.length >= 3) return;
    obstacles.push({
        x: Math.random() * (canvas.width - 50),
        y: -50,
        width: 50,
        height: 50,
        speed: Math.random() * 2 + 2,
        color: '#b39d7eff',
        rotation: 0,
        rotation_speed: (Math.random() - 0.5) * 0.1
    });
    if (!boss_defeat_first_time) {
        obstacles.push({
        x: Math.random() * (canvas.width - 50),
        y: -50,
        width: 50,
        height: 50,
        speed: Math.random() * 2 + 2,
        color: '#b39d7eff',
        rotation: 0,
        rotation_speed: (Math.random() - 0.5) * 0.1
    });
    }
}

// 生成道具
function spawn_power_up(x, y) {
    if (game_state !== 'playing') return;

    power_ups.push({
        x: x - 10, // 居中放置
        y: y - 10, // 居中放置
        width: 20,
        height: 20,
        speed: 2,
        color: '#4caf50', // 绿色
        rotation: 0,
        pulse_phase: Math.random() * Math.PI * 2 // 脉冲效果
    });
}


// 生成Boss
function spawn_boss() {
    if (game_state !== 'playing' || boss_active) return;

    boss_active = true;
    boss = {
        x: canvas.width / 2 - 75, // 屏幕中央
        y: -100, // 从屏幕上方进入
        width: 150,
        height: 150,
        speed: 1,
        color: '#ff5722', // 橙色
        health: 30,
        max_health: 30,
        attack_mode: 'charge', // charge或shoot
        attack_timer: 0,
        charge_timer: 0,
        pulse_phase: Math.random() * Math.PI * 2,
        is_charging: false,
        charge_target_x: player.x,
        charge_target_y: player.y
    };

    // 启动时间限制机制
    boss_time_limit_active = true;
    boss_time_remaining = boss_time_limit; // 20秒倒计时
    boss_time_warning_active = false;
    boss_time_warning_timer = 0;

    console.log('Boss出现！生命值：30，请在20秒内击杀！');
}

// 生成Boss子弹
function spawn_boss_bullet(x, y, target_x, target_y) {
    const dx = target_x - x;
    const dy = target_y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    boss_bullets.push({
        x: x,
        y: y,
        width: 15,
        height: 15,
        speed_x: (dx / distance) * 6,
        speed_y: (dy / distance) * 6,
        color: '#ff9800'
    });
}

// 更新Boss
function update_boss() {
    if (!boss_active || !boss) return;
    boss_timer++;
    boss_attack_timer++;
    // 时间暂停期间不更新Boss
    if (time_stop_active) return;
    // 更新时间限制
    if (boss_time_limit_active) {
        // 每帧减少剩余时间（假设60fps，20秒=1200帧）
        boss_time_remaining -= 1 / 60;

        // 检查时间是否耗尽
        if (boss_time_remaining <= 0) {
            boss_time_remaining = 0;
            // 时间耗尽，游戏失败
            console.log('时间耗尽！Boss未被击杀，游戏失败！');
            game_over();
            return;
        }

        // 检查是否需要显示时间警告（最后5秒）
        if (boss_time_remaining <= 5 && !boss_time_warning_active) {
            boss_time_warning_active = true;
            boss_time_warning_timer = 0;
            console.log('警告：剩余时间不足5秒！');
        }

        // 更新时间警告效果
        if (boss_time_warning_active) {
            boss_time_warning_timer++;
        }
    }

    // 更新Boss位置（从屏幕上方移动到屏幕上方1/4位置）
    if (boss.y < canvas.height / 4) {
        boss.y += boss.speed * speed_multiplier;
    }

    // 更新脉冲效果
    boss.pulse_phase += 0.05;

    // Boss攻击行为
    if (boss_attack_timer >= boss_attack_interval) {
        boss_attack_timer = 0;

        // 随机选择攻击模式
        if (Math.random() < 0.9) {
            // 60%概率发射子弹
            boss.attack_mode = 'shoot';
            // 发射3个子弹
            for (let i = 0; i < 3; i++) {
                const angle = (i - 1) * Math.PI / 6; // 分散角度
                const target_x = player.x + player.width / 2 + Math.cos(angle) * 100;
                const target_y = player.y + player.height / 2 + Math.sin(angle) * 100;
                spawn_boss_bullet(
                    boss.x + boss.width / 2,
                    boss.y + boss.height / 2,
                    target_x,
                    target_y
                );
            }
        } else {
            // 40%概率冲锋
            boss.attack_mode = 'charge';
            boss.is_charging = true;
            boss.charge_timer = 0;
            boss.charge_target_x = player.x;
            boss.charge_target_y = player.y;
        }
    }

    // 处理冲锋行为
    if (boss.is_charging) {
        boss.charge_timer++;
        const dx = boss.charge_target_x - (boss.x + boss.width / 2);
        const dy = boss.charge_target_y - (boss.y + boss.height / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            boss.x += (dx / distance) * 8 * speed_multiplier;
            boss.y += (dy / distance) * 8 * speed_multiplier;
        }

        // 冲锋持续1.5秒
        if (boss.charge_timer >= 90) { // 90帧约1.5秒
            boss.is_charging = false;
        }

        // 边界检查，防止Boss冲出屏幕
        boss.x = Math.max(0, Math.min(canvas.width - boss.width, boss.x));
        boss.y = Math.max(0, Math.min(canvas.height - boss.height, boss.y));
    }

    // 检查Boss是否与玩家碰撞
    if (
        player.x < boss.x + boss.width &&
        player.x + player.width > boss.x &&
        player.y < boss.y + boss.height &&
        player.y + player.height > boss.y
    ) {
        game_over();
        return;
    }
}

// 更新Boss子弹
function update_boss_bullets() {
    for (let i = boss_bullets.length - 1; i >= 0; i--) {
        const bullet = boss_bulles[i];
        if (!time_stop_active) {
            // 更新子弹位置
            bullet.x += bullet.speed_x * speed_multiplier;
            bullet.y += bullet.speed_y * speed_multiplier;
        }

        // 移除超出屏幕的子弹
        if (bullet.x < -50 || bullet.x > canvas.width + 50 ||
            bullet.y < -50 || bullet.y > canvas.height + 50) {
            boss_bullets.splice(i, 1);
            continue;
        }

        // 检查子弹是否与玩家碰撞
        if (!time_stop_active &&
            player.x < bullet.x + bullet.width &&
            player.x + player.width > bullet.x &&
            player.y < bullet.y + bullet.height &&
            player.y + player.height > bullet.y
        ) {
            game_over();
            return;
        }
    }
}

// 更新游戏对象
function update() {
    // 更新存活时间（只在游戏进行中时更新）
    if (game_state === 'playing') {
        game_time = Math.floor((Date.now() - game_start_time) / 1000);

        // 更新存活时间显示
        if (time_display_element) {
            const minutes = Math.floor(game_time / 60);
            const seconds = game_time % 60;
            time_display_element.textContent = `存活时间: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    // 更新时间暂停技能状态
    update_time_stop();

    // 更新游戏速度增加机制
    game_speed_timer++;
    if (game_speed_timer >= game_speed_increase_interval) {
        game_speed_timer = 0;
        speed_multiplier += speed_increase_amount;
        speed_increase_active = true;
        speed_increase_timer = 0;
        console.log(`游戏速度增加！当前速度倍数：${speed_multiplier.toFixed(2)}`);
    }

    // 更新速度增加提示
    if (speed_increase_active) {
        speed_increase_timer++;
        if (speed_increase_timer >= speed_increase_duration) {
            speed_increase_active = false;
        }
    }

    // 更新警告机制
    update_warning();

    // 更新特殊事件
    update_special_event();

    // 更新蓄力状态
    if (charging && !time_stop_active) {
        const charge_time = Date.now() - charge_start_time;
        // 如果蓄力时间达到要求，则可以发射大型子弹
        // if (charge_time >= charge_duration) {
        //
        // }
    }

    // 更新星星背景
    for (let star of stars) {
        dx = star.speedx * (speed_multiplier * 2);
        dy = star.speed * (speed_multiplier * 2);
        if (boss_active) {
            dx *= -1.5;
            dy *= -1.5;
        }
        star.x += dx;
        star.y += dy;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
        if (star.y < 0) {
            star.y = canvas.height;
            star.x = Math.random() * canvas.width;
        }
    }

    // 更新星云
    for (let nebula of nebulas) {
        nebula.x += nebula.speed_x;
        nebula.y += nebula.speed_y;

        // 边界反弹
        if (nebula.x - nebula.radius < 0 || nebula.x + nebula.radius > canvas.width) {
            nebula.speed_x *= -1;
        }
        if (nebula.y - nebula.radius < 0 || nebula.y + nebula.radius > canvas.height) {
            nebula.speed_y *= -1;
        }
    }

    // 更新闪烁光点
    for (let sparkle of sparkles) {
        // 更新亮度
        sparkle.brightness += sparkle.pulse_speed * sparkle.pulse_direction;

        // 反转脉冲方向
        if (sparkle.brightness >= 1 || sparkle.brightness <= 0) {
            sparkle.pulse_direction *= -1;
        }

        // 限制亮度范围
        sparkle.brightness = Math.max(0, Math.min(1, sparkle.brightness));
    }

    // 更新边框外背景星星
    for (let star of border_stars) {
        star.x += star.speed_x;
        star.y += star.speed_y;

        // 边界处理 - 让星星在更大的区域内循环
        if (star.x < -100) star.x = canvas.width + 100;
        if (star.x > canvas.width + 100) star.x = -100;
        if (star.y < -100) star.y = canvas.height + 100;
        if (star.y > canvas.height + 100) star.y = -100;
    }

    // 更新玩家位置
    let moving_left = false;
    let moving_right = false;
    if (keys['ArrowLeft'] || keys['KeyA']) {
        player.x -= player.speed;
        moving_left = true;
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        player.x += player.speed;
        moving_right = true;
    }
    if (keys['ArrowUp'] || keys['KeyW']) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] || keys['KeyS']) {
        player.y += player.speed;
    }

    // 设置目标倾斜角度
    if (moving_left) {
        player.target_tilt = -0.3; // 向左倾斜
    } else if (moving_right) {
        player.target_tilt = 0.3;  // 向右倾斜
    } else {
        player.target_tilt = 0;    // 回正
    }

    // 平滑地更新倾斜角度
    player.tilt += (player.target_tilt - player.tilt) * player.tilt_speed;

    // 添加环绕机制 - 玩家从屏幕一侧边缘传送到另一侧
    if (player.x + player.width < 0) {
        player.x = canvas.width;
    } else if (player.x > canvas.width) {
        player.x = -player.width;
    }

    // if (player.y + player.height < 0) {
    //     player.y = canvas.height;
    // } else if (player.y > canvas.height) {
    //     player.y = -player.height;
    // }
    if (player.y < 0) {
        player.y = 0;
    } else if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
    // 记录玩家位置到轨迹线数组
    player.trail.push({ x: player.x + player.width / 2, y: player.y + 15 + player.height / 2 });
    if (player.trail.length > 30) {  // 限制轨迹线长度
        player.trail.shift();
    }

    // 更新子弹位置
    for (let i = bullets.length - 1; i >= 0; i--) {
        // 添加拖尾效果
        bullets[i].trail.push({ x: bullets[i].x + bullets[i].width / 2, y: bullets[i].y + bullets[i].height });
        if (bullets[i].trail.length > 5) {
            bullets[i].trail.shift();
        }

        bullets[i].y -= bullets[i].speed * speed_multiplier;
        // 移除超出屏幕的子弹
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
            continue;
        }
        // 检查子弹是否击中Boss
        if (boss_active && boss) {
            if (
                bullets[i] &&
                bullets[i].x < boss.x + boss.width &&
                bullets[i].x + bullets[i].width > boss.x &&
                bullets[i].y < boss.y + boss.height &&
                bullets[i].y + bullets[i].height > boss.y
            ) {
                // 击中Boss，减少生命值
                boss.health -= 1;

                // 如果Boss生命值为0，移除Boss并创建爆炸效果
                if (boss.health <= 0) {
                    boss_defeated();
                }

                bullets.splice(i, 1);
                continue;
            }
        }

        // 检查子弹是否击中敌机
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (
                bullets[i] &&
                bullets[i].x < enemies[j].x + enemies[j].width &&
                bullets[i].x + bullets[i].width > enemies[j].x &&
                bullets[i].y < enemies[j].y + enemies[j].height &&
                bullets[i].y + bullets[i].height > enemies[j].y
            ) {
                // 创建爆炸效果
                explosions.push({
                    x: enemies[j].x + enemies[j].width / 2,
                    y: enemies[j].y + enemies[j].height / 2,
                    radius: 5,
                    alpha: 1,
                    expansion_rate: 0.5,
                    fade_rate: 0.02
                });

                // 击中敌机
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 10;
                score_display.textContent = `得分: ${score}`;

                // 播放敌人爆炸音效
                play_sound(crash_sound);

                break;
            }
        }


        // 检查子弹是否击中六芒星敌机
        for (let j = hexagram_enemies.length - 1; j >= 0; j--) {
            if (
                bullets[i] &&
                bullets[i].x < hexagram_enemies[j].x + hexagram_enemies[j].width &&
                bullets[i].x + bullets[i].width > hexagram_enemies[j].x &&
                bullets[i].y < hexagram_enemies[j].y + hexagram_enemies[j].height &&
                bullets[i].y + bullets[i].height > hexagram_enemies[j].y
            ) {
                // 创建爆炸效果
                explosions.push({
                    x: hexagram_enemies[j].x + hexagram_enemies[j].width / 2,
                    y: hexagram_enemies[j].y + hexagram_enemies[j].height / 2,
                    radius: 8,
                    alpha: 1,
                    expansion_rate: 0.6,
                    fade_rate: 0.03
                });
                // 击中六芒星敌机
                hexagram_enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 20;
                score_display.textContent = `得分: ${score}`;

                // 播放敌人爆炸音效
                play_sound(crash_sound);

                break;
            }
        }
        for (let j = boss_bullets.length - 1; j >= 0; j--) {
            if (
                !time_stop_active && // 时间暂停期间禁用碰撞检测
                bullets[i] &&
                bullets[i].x < boss_bullets[j].x + boss_bullets[j].width &&
                bullets[i].x + bullets[i].width > boss_bullets[j].x &&
                bullets[i].y < boss_bullets[j].y + boss_bullets[j].height &&
                bullets[i].y + bullets[i].height > boss_bullets[j].y
            ) {
                // 击中Boss子弹，移除子弹和Boss子弹
                boss_bullets.splice(j, 1);
                bullets.splice(i, 1);
                score += 2; // 击毁Boss子弹得分
                score_display.textContent = `得分: ${score}`;
                break;
            }
        }
        // 检查子弹是否击中超级敌人
        for (let j = super_enemies.length - 1; j >= 0; j--) {
            if (
                bullets[i] &&
                bullets[i].x < super_enemies[j].x + super_enemies[j].width &&
                bullets[i].x + bullets[i].width > super_enemies[j].x &&
                bullets[i].y < super_enemies[j].y + super_enemies[j].height &&
                bullets[i].y + bullets[i].height > super_enemies[j].y
            ) {
                // 击中超级敌人，减少生命值
                super_enemies[j].life--;

                // 如果生命值为0，移除超级敌人并创建爆炸效果
                if (super_enemies[j].life <= 0) {
                    // 创建爆炸效果
                    explosions.push({
                        x: super_enemies[j].x + super_enemies[j].width / 2,
                        y: super_enemies[j].y + super_enemies[j].height / 2,
                        radius: 12,
                        alpha: 1,
                        expansion_rate: 0.8,
                        fade_rate: 0.025
                    });

                    // 50%概率生成道具
                    if (Math.random() < 0.5) {
                        spawn_power_up(super_enemies[j].x + super_enemies[j].width / 2, super_enemies[j].y + super_enemies[j].height / 2);
                    }

                    super_enemies.splice(j, 1);
                    score += 50;
                    score_display.textContent = `得分: ${score}`;
                    play_sound(crash_sound);
                }

                bullets.splice(i, 1);
                break;
            }
        }
    }

    // 更新大型子弹位置
    for (let i = charged_bullets.length - 1; i >= 0; i--) {
        const bullet = charged_bullets[i];

        // 添加拖尾效果
        bullet.trail.push({ x: bullet.x + bullet.width / 2, y: bullet.y + bullet.height });
        if (bullet.trail.length > 25) {
            bullet.trail.shift();
        }
        if (!time_stop_active) {
            // 更新子弹位置
            // bullet.x -= bullet.speed_x * speed_multiplier;
            bullet.y -= bullet.speed * speed_multiplier;
        }

        // 移除超出屏幕的子弹
        if (bullet.y + bullet.height < 0) {
            charged_bullets.splice(i, 1);
            continue;
        }
        // 检查大型子弹是否击中Boss
        if (boss_active && boss) {
            if (
                bullet.x < boss.x + boss.width &&
                bullet.x + bullet.width > boss.x &&
                bullet.y < boss.y + boss.height &&
                bullet.y + bullet.height > boss.y
            ) {
                // 击中Boss，减少10点生命值（相当于10次普通攻击）
                boss.health -= 10;

                // 如果Boss生命值为0，移除Boss并创建爆炸效果
                if (boss.health <= 0) {
                    boss_defeated();
                }

                charged_bullets.splice(i, 1);
                continue;
            }
        }
        for (let j = boss_bullets.length - 1; j >= 0; j--) {
            if (
                bullets[i].x < boss_bullets[j].x + boss_bullets[j].width &&
                bullets[i].x + bullets[i].width > boss_bullets[j].x &&
                bullets[i].y < boss_bullets[j].y + boss_bullets[j].height &&
                bullets[i].y + bullets[i].height > boss_bullets[j].y
            ) {
                // 击中Boss子弹，移除子弹和Boss子弹
                boss_bullets.splice(j, 1);
                bullets.splice(i, 1);
                score += 2; // 击毁Boss子弹得分
                score_display.textContent = `得分: ${score}`;
            }
        }
        // 检查大型子弹是否击中普通敌机
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (
                bullet.x < enemies[j].x + enemies[j].width &&
                bullet.x + bullet.width > enemies[j].x &&
                bullet.y < enemies[j].y + enemies[j].height &&
                bullet.y + bullet.height > enemies[j].y
            ) {
                // 创建爆炸效果
                explosions.push({
                    x: enemies[j].x + enemies[j].width / 2,
                    y: enemies[j].y + enemies[j].height / 2,
                    radius: 5,
                    alpha: 1,
                    expansion_rate: 0.5,
                    fade_rate: 0.02
                });
                // 击中敌机
                enemies.splice(j, 1);
                score += 10;
                score_display.textContent = `得分: ${score}`;

                // 播放敌人爆炸音效
                play_sound(crash_sound);
            }
        }

        // 检查大型子弹是否击中六芒星敌机
        for (let j = hexagram_enemies.length - 1; j >= 0; j--) {
            if (
                bullet.x < hexagram_enemies[j].x + hexagram_enemies[j].width &&
                bullet.x + bullet.width > hexagram_enemies[j].x &&
                bullet.y < hexagram_enemies[j].y + hexagram_enemies[j].height &&
                bullet.y + bullet.height > hexagram_enemies[j].y
            ) {
                // 创建爆炸效果
                explosions.push({
                    x: hexagram_enemies[j].x + hexagram_enemies[j].width / 2,
                    y: hexagram_enemies[j].y + hexagram_enemies[j].height / 2,
                    radius: 8,
                    alpha: 1,
                    expansion_rate: 0.6,
                    fade_rate: 0.03
                });
                // 击中六芒星敌机
                hexagram_enemies.splice(j, 1);
                score += 20;
                score_display.textContent = `得分: ${score}`;

                // 播放敌人爆炸音效
                play_sound(crash_sound);
            }
        }

        // 检查大型子弹是否击中超级敌人
        for (let j = super_enemies.length - 1; j >= 0; j--) {
            if (
                bullet.x < super_enemies[j].x + super_enemies[j].width &&
                bullet.x + bullet.width > super_enemies[j].x &&
                bullet.y < super_enemies[j].y + super_enemies[j].height &&
                bullet.y + bullet.height > super_enemies[j].y
            ) {
                // 击中超级敌人，减少生命值
                super_enemies[j].life = 0

                // 如果生命值为0，移除超级敌人并创建爆炸效果
                if (super_enemies[j].life <= 0) {
                    // 创建爆炸效果
                    explosions.push({
                        x: super_enemies[j].x + super_enemies[j].width / 2,
                        y: super_enemies[j].y + super_enemies[j].height / 2,
                        radius: 12,
                        alpha: 1,
                        expansion_rate: 0.8,
                        fade_rate: 0.025
                    });
                    // 50%概率生成道具
                    if (Math.random() < 0.5) {
                        spawn_power_up(super_enemies[j].x + super_enemies[j].width / 2, super_enemies[j].y + super_enemies[j].height / 2);
                    }
                    play_sound(crash_sound);
                    super_enemies.splice(j, 1);
                    score += 50;
                    score_display.textContent = `得分: ${score}`;
                }
            }
        }

        // 检查大型子弹是否击中障碍物
        // 时间暂停期间禁用碰撞检测
        for (let j = obstacles.length - 1; j >= 0; j--) {
            if (
                bullet.x < obstacles[j].x + obstacles[j].width &&
                bullet.x + bullet.width > obstacles[j].x &&
                bullet.y < obstacles[j].y + obstacles[j].height &&
                bullet.y + bullet.height > obstacles[j].y
            ) {
                // 击中障碍物，移除它
                play_sound(crash_sound);
                obstacles.splice(j, 1);
                score += 5;
                score_display.textContent = `得分: ${score}`;
            }
        }
    }
    // 更新敌机位置
    for (let i = enemies.length - 1; i >= 0; i--) {
        // 更新时间暂停期间不移动敌人
        if (!time_stop_active) {
            enemies[i].y += enemies[i].speed * speed_multiplier;
        }

        // 添加环绕机制 - 敌机从屏幕一侧边缘传送到另一侧
        if (enemies[i].x + enemies[i].width < 0) {
            enemies[i].x = canvas.width;
        } else if (enemies[i].x > canvas.width) {
            enemies[i].x = -enemies[i].width;
        }

        if (enemies[i].y + enemies[i].height < 0) {
            enemies[i].y = canvas.height;
        } else if (enemies[i].y > canvas.height && Math.random() < 0.7) {
            enemies[i].y = -enemies[i].height;
        }

        // 移除超出屏幕的敌机
        // 但为了防止意外情况，仍然保留
        if (enemies[i].y > canvas.height || enemies[i].y < -100) {
            enemies.splice(i, 1);
            continue;
        }

        // 检查是否与玩家碰撞
        if (!time_stop_active &&
            player.x < enemies[i].x + enemies[i].width &&
            player.x + player.width > enemies[i].x &&
            player.y < enemies[i].y + enemies[i].height &&
            player.y + player.height > enemies[i].y
        ) {
            // 游戏结束
            game_over();
            return;
        }
    }

    // 更新六芒星敌机位置和行为
    for (let i = hexagram_enemies.length - 1; i >= 0; i--) {
        const enemy = hexagram_enemies[i];

        // 增加跟踪计时器
        enemy.tracking_timer++;

        // 跟踪玩家一小段时间
        if (!time_stop_active && // 时间暂停期间禁用碰撞检测
            enemy.tracking_timer < enemy.max_tracking_time) {
            // 计算到玩家的方向
            const dx = player.x + player.width / 2 - (enemy.x + enemy.width / 2);
            const dy = player.y + player.height / 2 - (enemy.y + enemy.height / 2);
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0) {
                // 向玩家移动
                enemy.x += (dx / distance) * enemy.speed * 0.5 * speed_multiplier;
                enemy.y += (dy / distance) * enemy.speed * 0.5 * speed_multiplier;
            }
            enemy.rotation += 0.05;
        } else if (!time_stop_active) {
            // 跟踪时间结束后，继续向下移动
            enemy.y += enemy.speed * speed_multiplier;
            enemy.rotation += 0.05;
        }
        // 自爆机制
        if (enemy.tracking_timer >= enemy.explode_time) {
            // 创建爆炸效果
            explosions.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                radius: 15,
                alpha: 1,
                expansion_rate: 1.0,
                fade_rate: 0.03
            });

            // 移除敌机
            hexagram_enemies.splice(i, 1);
            continue;
        }

        // 检查是否与玩家碰撞
        if (!time_stop_active &&
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            // 游戏结束
            game_over();
            return;
        }
    }

    // 更新超级敌人位置和行为
    for (let i = super_enemies.length - 1; i >= 0; i--) {
        const enemy = super_enemies[i];

        // 更新时间暂停期间不移动超级敌人
        if (!time_stop_active) {
            // 增加跟踪计时器
            enemy.tracking_timer++;

            // 更强的跟踪玩家行为
            const dx = player.x + player.width / 2 - (enemy.x + enemy.width / 2);
            const dy = player.y + player.height / 2 - (enemy.y + enemy.height / 2);
            const distance = Math.sqrt(dx * dx + dy * dy);
            enemy.rotation += 0.1;

            if (distance > 0) {
                // 向玩家移动，跟踪强度更高
                const move_speed = enemy.speed * 0.75 * speed_multiplier;
                enemy.x += (dx / distance) * move_speed;
                enemy.y += (dy / distance) * move_speed;
            }
        }
        // 检查是否与玩家碰撞
        if (!time_stop_active &&
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            // 游戏结束
            game_over();
            return;
        }
    }
    // 更新Boss
    update_boss();

    // 更新Boss子弹
    update_boss_bullets();
    // 更新障碍物位置
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];

        // 更新时间暂停期间不移动障碍物
        if (!time_stop_active) {
            // 特殊障碍物使用特殊移动逻辑
            if (obstacle.is_special) {
                obstacle.x += obstacle.speed_x * speed_multiplier;
                obstacle.y += obstacle.speed_y * speed_multiplier;
            } else {
                // 普通障碍物使用原有逻辑
                obstacle.y += obstacle.speed * speed_multiplier;
            }

            obstacle.rotation += obstacle.rotation_speed;
        }

        // 移除超出屏幕的障碍物
        if (obstacle.y > canvas.height + 100 || obstacle.x < -100 || obstacle.x > canvas.width + 100) {
            obstacles.splice(i, 1);
            continue;
        }

        // 检查是否与玩家碰撞
        if (!time_stop_active &&
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            // 游戏结束
            game_over();
            return;
        }
    }

    // 更新爆炸效果
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];
        explosion.radius += explosion.expansion_rate;
        explosion.alpha -= explosion.fade_rate;

        // 移除已经消失的爆炸效果
        if (explosion.alpha <= 0) {
            explosions.splice(i, 1);
        }
    }

    // 更新道具位置
    for (let i = power_ups.length - 1; i >= 0; i--) {
        const power_up = power_ups[i];
        power_up.y += power_up.speed;

        // 移除超出屏幕的道具
        if (power_up.y > canvas.height) {
            power_ups.splice(i, 1);
            continue;
        }

        // 检查是否与玩家碰撞
        if (
            player.x < power_up.x + power_up.width &&
            player.x + player.width > power_up.x &&
            player.y < power_up.y + power_up.height &&
            player.y + player.height > power_up.y
        ) {
            // 触发道具效果：清空全场敌人和障碍物
            clear_all_enemies_and_obstacles();

            // 移除道具
            power_ups.splice(i, 1);
        }
    }
}


// 绘制玩家战机
function draw_player() {
    // 绘制轨迹线
    draw_player_trail();

    // 保存当前绘图状态
    ctx.save();
    // 移动到玩家中心点并应用倾斜变换
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(player.tilt);

    // 绘制战机主体（相对于新的坐标系）
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(-player.width / 2, player.height / 2);
    ctx.lineTo(player.width / 2, player.height / 2);
    ctx.closePath();
    ctx.fill();

    // 绘制战机细节（适应新尺寸）
    ctx.fillStyle = '#00bcd4';
    ctx.fillRect(-3, -player.height / 2 + 6, 6, 9);

    // 绘制引擎效果（适应新尺寸）
    const engine_glow = Math.sin(Date.now() / 100) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(79, 195, 247, ${engine_glow})`;
    ctx.beginPath();
    ctx.moveTo(-5, player.height / 2);
    ctx.lineTo(0, player.height / 2 + 10);
    ctx.lineTo(5, player.height / 2);
    ctx.closePath();
    ctx.fill();

    // 恢复绘图状态
    ctx.restore();
}


function draw_obstacle(obstacle) {
    ctx.save();
    ctx.translate(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    ctx.rotate(obstacle.rotation);


    ctx.fillStyle = obstacle.color;
    ctx.beginPath();

    const radius = obstacle.width / 2;

    // 绘制外六边形
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.fill();

    // 绘制内六边形（旋转30度形成六芒星）
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    const inner_radius = radius * 0.5;
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6; // 旋转30度
        const x = Math.cos(angle) * inner_radius;
        const y = Math.sin(angle) * inner_radius;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// 绘制子弹
function draw_bullet(bullet) {
    // 绘制拖尾效果
    for (let i = 0; i < bullet.trail.length; i++) {
        const alpha = i / bullet.trail.length * 0.7;
        ctx.fillStyle = `rgba(79, 195, 247, ${alpha})`;
        const size = (i + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(bullet.trail[i].x, bullet.trail[i].y, size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制子弹主体
    ctx.fillStyle = bullet.color;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width, 0, Math.PI * 2);
    ctx.fill();

    // 绘制子弹光晕
    const gradient = ctx.createRadialGradient(
        bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, 0,
        bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width * 2
    );
    gradient.addColorStop(0, 'rgba(79, 195, 247, 0.8)');
    gradient.addColorStop(1, 'rgba(79, 195, 247, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width * 2, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制大型子弹
function draw_charged_bullet(bullet) {
    // 绘制拖尾效果（更长更亮）
    for (let i = 0; i < bullet.trail.length; i++) {
        const alpha = i / bullet.trail.length * 0.9;
        ctx.fillStyle = `rgba(34, 255, 237, ${alpha})`;
        const size = (i + 1) * 1;
        ctx.beginPath();
        ctx.arc(bullet.trail[i].x, bullet.trail[i].y, size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制子弹主体（更大的圆形）
    ctx.fillStyle = bullet.color;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2);
    ctx.fill();
    // 绘制子弹光晕（更强的光晕效果）
    const gradient = ctx.createRadialGradient(
        bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, 0,
        bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width * 1
    );
    gradient.addColorStop(0, 'rgba(34, 255, 185, 0.9)');
    gradient.addColorStop(0.7, 'rgba(34, 255, 237, 0.4)');
    gradient.addColorStop(1, 'rgba(34, 240, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width * 3, 0, Math.PI * 2);
    ctx.fill();

    // 绘制额外的视觉效果（中心亮点）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, bullet.width / 4, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制玩家轨迹线
function draw_player_trail() {
    // 绘制轨迹线
    for (let i = 0; i < player.trail.length; i++) {
        const alpha = i / player.trail.length * 0.2;
        player.trail[i].y += 5; // 轨迹线缓慢上升
        ctx.fillStyle = `rgba(79, 195, 247, ${alpha})`;
        const size = (i + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(player.trail[i].x, player.trail[i].y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 绘制爆炸效果
function draw_explosion(explosion) {
    ctx.save();

    // 创建径向渐变
    const gradient = ctx.createRadialGradient(
        explosion.x, explosion.y, 0,
        explosion.x, explosion.y, explosion.radius
    );
    gradient.addColorStop(0, `rgba(150, 200, 250, ${explosion.alpha})`); // 黄色中心
    gradient.addColorStop(0.5, `rgba(100, 100, 255, ${explosion.alpha * 0.7})`); // 橙色中间
    gradient.addColorStop(1, `rgba(255, 69, 0, 0)`); // 红色边缘，透明

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// 绘制道具
function draw_power_up(power_up) {
    ctx.save();

    // 计算脉冲效果
    const pulse = Math.sin(power_up.pulse_phase) * 0.3 + 1;

    // 绘制外圈光环
    ctx.strokeStyle = `rgba(176, 175, 80, ${0.7 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(power_up.x + power_up.width / 2, power_up.y + power_up.height / 2, power_up.width / 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    // 绘制填充好的菱形
    ctx.save();
    ctx.translate(power_up.x + power_up.width / 2, power_up.y + power_up.height / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = power_up.color;
    ctx.beginPath();
    ctx.moveTo(0, -power_up.height / 2);
    ctx.lineTo(power_up.width / 2, 0);
    ctx.lineTo(0, power_up.height / 2);
    ctx.lineTo(-power_up.width / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // 更新脉冲相位
    power_up.pulse_phase += 0.1;

    ctx.restore();
}

// 绘制游戏对象
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制星云背景
    for (let nebula of nebulas) {
        const gradient = ctx.createRadialGradient(
            nebula.x, nebula.y, 0,
            nebula.x, nebula.y, nebula.radius
        );
        gradient.addColorStop(0, nebula.color);
        // gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        if(boss_active){
            gradient.addColorStop(0.5, 'rgba(255, 0, 0, 0.09)');
        } else {
            gradient.addColorStop(0.5, 'rgba(0, 0, 255, 0.05)');
        }
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制星星背景
    for (let star of stars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制闪烁光点
    for (let sparkle of sparkles) {
        ctx.fillStyle = `rgba(255, 255, 200, ${sparkle.brightness})`;
        ctx.beginPath();
        ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, Math.PI * 2);
        ctx.fill();
    }
    draw_special_event();

    // 绘制玩家战机
    draw_player();

    // 绘制子弹
    for (let bullet of bullets) {
        draw_bullet(bullet);
    }

    // 绘制大型子弹
    for (let bullet of charged_bullets) {
        draw_charged_bullet(bullet);
    }

    // 绘制敌方战机
    for (let enemy of enemies) {
        draw_enemy(enemy);
    }

    // 绘制六芒星敌机
    for (let enemy of hexagram_enemies) {
        draw_hexagram(enemy);
    }
    // 绘制Boss
    draw_boss();

    // 绘制Boss子弹
    for (let bullet of boss_bullets) {
        draw_boss_bullet(bullet);
    }
    // 绘制超级敌人
    for (let enemy of super_enemies) {
        draw_super_enemy(enemy);
    }

    // 绘制障碍物
    for (let obstacle of obstacles) {
        draw_obstacle(obstacle);
    }

    // 绘制爆炸效果
    for (let explosion of explosions) {
        draw_explosion(explosion);
    }

    // 绘制道具
    for (let power_up of power_ups) {
        draw_power_up(power_up);
    }

    // 绘制屏幕变红效果
    if (screen_red_intensity > 0) {
        ctx.fillStyle = `rgba(255, 0, 0, ${screen_red_intensity * 0.4})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 绘制时间暂停效果（灰色滤镜）
    draw_time_stop_effect();
    draw_skill_cooldown();

    // 绘制速度倍数显示
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '14px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`速度: ${speed_multiplier.toFixed(2)}x`, canvas.width - 10, 30);

    // 绘制警告文本
    draw_warning();

    // 绘制速度增加提示
    draw_speed_increase();
    // 绘制环绕战机的圆环效果
    draw_player_circles();
    // 绘制蓄力进度条
    // if (charging) {
    //     const charge_time = Date.now() - charge_start_time;
    //     // 根据是否无敌模式选择蓄力时间
    //     const current_charge_duration = invincible_mode ? invincible_charge_duration : normal_charge_duration;
    //     const charge_ratio = Math.min(1, charge_time / current_charge_duration);

    //     // 绘制蓄力进度条背景
    //     ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    //     ctx.fillRect(canvas.width / 2 - 50, canvas.height - 30, 100, 10);

    //     // 绘制蓄力进度条
    //     ctx.fillStyle = charge_ratio >= 1 ? '#4caf50' : '#ff9800';  // 蓄力完成时变为绿色
    //     ctx.fillRect(canvas.width / 2 - 50, canvas.height - 30, 100 * charge_ratio, 10);

    //     // 绘制蓄力文本
    //     ctx.fillStyle = 'white';
    //     ctx.font = '12px Arial';
    //     ctx.textAlign = 'center';
    //     ctx.fillText('蓄力中...', canvas.width / 2, canvas.height - 35);
    // }
    draw_invincible_effect();
}


// 绘制边框外背景特效
function draw_border_background() {
    // 清空背景特效容器
    background_effect.innerHTML = '';

    // 创建边框外星星
    for (let star of border_stars) {
        const star_element = document.createElement('div');
        star_element.style.position = 'absolute';
        star_element.style.left = `${star.x}px`;
        star_element.style.top = `${star.y}px`;
        star_element.style.width = `${star.size}px`;
        star_element.style.height = `${star.size}px`;
        star_element.style.backgroundColor = `rgba(255, 255, 255, ${star.brightness})`;
        star_element.style.borderRadius = '50%';
        star_element.style.boxShadow = `0 0 ${star.size * 2}px rgba(255, 255, 255, ${star.brightness})`;
        background_effect.appendChild(star_element);
    }
}


// 游戏循环逻辑，处理boss_defeat状态
function game_loop() {
    if (game_state === 'playing') {
        update();
        draw();
        draw_border_background();
        animation_id = requestAnimationFrame(game_loop);
    } else if (game_state === 'menu' || game_state === 'paused' || game_state === 'game_over' || game_state === 'boss_defeat') {
        update_border_background();
        draw_border_background();
        // 只在游戏暂停、菜单或游戏结束时继续动画循环
        if (game_state !== 'playing') {
            animation_id = requestAnimationFrame(game_loop);
        }
    } else if (game_state === 'paused') {
        // 暂停状态下只绘制边框背景，不更新游戏逻辑
        draw_border_background();
        animation_id = requestAnimationFrame(game_loop);
    }
}


// 更新边框背景（在非游戏状态下调用）
function update_border_background() {
    // 更新边框外背景星星
    for (let star of border_stars) {
        star.x += star.speed_x;
        star.y += star.speed_y;

        // 边界处理 - 让星星在更大的区域内循环
        if (star.x < -100) star.x = canvas.width + 100;
        if (star.x > canvas.width + 100) star.x = -100;
        if (star.y < -100) star.y = canvas.height + 100;
        if (star.y > canvas.height + 100) star.y = -100;
    }
}


// 激活特殊事件
function activate_special_event() {
    if (game_state !== 'playing') return;

    special_event_active = true;
    special_event_timer = 0;

    // 创建瞄准圈
    special_event_circle = {
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
        radius: 30,
        alpha: 1,
        pulse_speed: 0.1,
        pulse_direction: 1
    };

    console.log('特殊事件激活：瞄准玩家位置');
}

// 生成特殊障碍物
function spawn_special_obstacle() {
    if (game_state !== 'playing') return;

    // 计算到玩家的方向
    const dx = player.x + player.width / 2 - (special_event_obstacle.x + special_event_obstacle.width / 2);
    const dy = player.y + player.height / 2 - (special_event_obstacle.y + special_event_obstacle.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        // 设置障碍物朝向玩家移动
        special_event_obstacle.speed_x = (dx / distance) * 4 * (0.85 + Math.random() * 0.15);
        special_event_obstacle.speed_y = (dy / distance) * 4 * (0.85 + Math.random() * 0.15);
    }

    if (boss_active) {
        x = Math.random() / 3;
        special_event_obstacle.speed_x *= 1.3 + x;
        special_event_obstacle.speed_y *= 1.3 + x;
    }
    if (!boss_active && special_event_timer === special_event_duration) {
        x = Math.random() / 3;
        special_event_obstacle.speed_x *= 1.3 + x;
        special_event_obstacle.speed_y *= 1.3 + x;
        special_event_obstacle.color = '#ff0000e2';
        special_event_obstacle.rotation_speed = 1;
    }

    // 添加到障碍物数组
    obstacles.push(special_event_obstacle);
    special_event_obstacle = null;
    special_event_circle = null;

    console.log('特殊障碍物生成：直线飞向玩家');
}

// 更新特殊事件
function update_special_event() {
    if (!special_event_active) return;

    special_event_timer++;

    // 更新瞄准圈脉冲效果
    if (special_event_circle) {
        special_event_circle.alpha += special_event_circle.pulse_speed * special_event_circle.pulse_direction;

        if (special_event_circle.alpha >= 1 || special_event_circle.alpha <= 0.3) {
            special_event_circle.pulse_direction *= -1;
        }

        // 更新瞄准圈位置跟随玩家
        special_event_circle.x = player.x + player.width / 2;
        special_event_circle.y = player.y + player.height / 2;
    }

    // 如果瞄准时间结束，生成特殊障碍物
    if (special_event_timer >= special_event_duration && !special_event_obstacle) {
        // 从屏幕上方随机位置生成障碍物
        speedx = 2;
        colorx = '#816262ff';
        if (boss_active) {
            speedx = 1.1 + Math.random() / 3;
            colorx = '#a01500ff';
        }
        special_event_obstacle = {
            x: Math.random() * (canvas.width - 40),
            y: -40,
            width: 40,
            height: 40,
            speed_x: 0,
            speed_y: 2,
            color: colorx, // 红色特殊障碍物
            rotation: 0,
            rotation_speed: 0.1,
            speed: speedx,
            is_special: true // 标记为特殊障碍物
        };
        if (boss_active) {
            special_event_obstacle.rotation_speed = 0.3
        }
        // 延迟一帧后设置移动方向
        setTimeout(spawn_special_obstacle, 0);
    }
    num = 10;
    if (boss_active) {
        num = 50;
        if (special_event_timer >= special_event_duration + num && special_event_timer % 5 == 0) {
            special_event_active = false;
            special_event_timer = 0;
        }
    } else {
        // 如果特殊事件完成，重置状态
        if (special_event_timer >= special_event_duration + num) {
            special_event_active = false;
            special_event_timer = 0;
        }
    }

}

// 绘制特殊事件
function draw_special_event() {
    if (!special_event_active || !special_event_circle) return;

    // 保存当前绘图状态
    ctx.save();

    // 绘制红色闪烁瞄准圈
    ctx.strokeStyle = `rgba(255, 0, 0, ${special_event_circle.alpha})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]); // 虚线效果
    ctx.beginPath();
    ctx.arc(special_event_circle.x, special_event_circle.y, special_event_circle.radius, 0, Math.PI * 2);
    ctx.stroke();

    // 绘制瞄准线
    ctx.strokeStyle = `rgba(255, 100, 100, ${special_event_circle.alpha * 0.7})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([]);

    // 绘制十字瞄准线
    ctx.beginPath();
    ctx.moveTo(special_event_circle.x - special_event_circle.radius - 10, special_event_circle.y);
    ctx.lineTo(special_event_circle.x + special_event_circle.radius + 10, special_event_circle.y);
    ctx.moveTo(special_event_circle.x, special_event_circle.y - special_event_circle.radius - 10);
    ctx.lineTo(special_event_circle.x, special_event_circle.y + special_event_circle.radius + 10);
    ctx.stroke();

    // 绘制警告文本
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(255, 50, 50, ${special_event_circle.alpha})`;
    ctx.fillText('危险！', special_event_circle.x, special_event_circle.y - special_event_circle.radius - 20);

    ctx.restore();
}


// 开始游戏
function start_game() {
    // 清理之前的定时器
    clear_all_timers();
    boss_defeat_first_time = true;
    // 设置游戏开始时间
    game_start_time = Date.now();

    // 重置游戏时间
    game_time = 0;

    // 更新存活时间显示
    if (time_display_element) {
        time_display_element.textContent = `存活时间: 00:00`;
    }
    if (first_in_game) {
        if (!music_enabled) {
            toggle_music();
        }
        first_in_game = false;
    }
    init_game();
    init_sound_on_user_interaction();
    game_state = 'playing';
    start_menu.classList.add('hidden');
    pause_screen.classList.add('hidden');
    game_over_screen.classList.add('hidden');
    restart_all_timers();
    // 开始生成敌机和障碍物（保存定时器引用）
    // enemy_spawn_timer_id = setInterval(spawn_enemy, 1500);
    // hexagram_enemy_spawn_timer_id = setInterval(spawn_hexagram_enemy, 3000); // 每3秒生成一个六芒星敌人
    // obstacle_spawn_timer_id = setInterval(spawn_obstacle, 5000);
    // super_enemy_spawn_timer_id = setInterval(spawn_super_enemy, 8000); // 每8秒生成一个超级敌人

    // // 添加Boss生成定时器（每30秒）
    // boss_spawn_timer_id = setInterval(() => {

    //     if (boss_spawn_timer >= 35000) { // 第35秒开始出现Boss
    //         spawn_boss();
    //         boss_spawn_timer = 0;
    //     }
    // }, 30000);

    // // 添加警告机制定时器（每20秒）
    // warning_timer_id = setInterval(activate_warning, 20000);

    // // 添加特殊事件定时器（每5秒）
    // special_event_timer_id = setInterval(activate_special_event, special_event_interval);

    // 开始游戏循环
    game_loop();
}

// 

// 返回菜单
function show_menu() {
    game_state = 'menu';
    start_menu.classList.remove('hidden');
    pause_screen.classList.add('hidden');
    game_over_screen.classList.add('hidden');
    // 取消动画帧
    if (animation_id) {
        cancelAnimationFrame(animation_id);
        animation_id = null;
    }
}

// 显示游戏说明
function show_instructions() {
    start_menu.classList.add('hidden');
    instructions_screen.classList.remove('hidden');
}

function hide_instructions() {
    instructions_screen.classList.add('hidden');
    start_menu.classList.remove('hidden');
}

// 事件监听器
start_button.addEventListener('click', start_game);
instructions_button.addEventListener('click', show_instructions);
back_button.addEventListener('click', hide_instructions);
pause_button.addEventListener('click', pause_game);
resume_button.addEventListener('click', resume_game);
restart_button.addEventListener('click', restart_game);
menu_button.addEventListener('click', show_menu);
retry_button.addEventListener('click', restart_game);
menu_button2.addEventListener('click', show_menu);
music_button.addEventListener('click', toggle_music);


// document.addEventListener('keyup', function (e) {
//     keys[e.code] = false;
// });

// 初始化游戏菜单
show_menu();