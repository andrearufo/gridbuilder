var paths = {
    styles: {
        src: 'dev/scss/**/*.scss',
        dest: 'dist/css'
    },
    scripts: {
        src: 'dev/js/**/*.js',
        dest: 'dist/js'
    },
};

let gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
let rename = require('gulp-rename');
let postcss = require('gulp-postcss');
let autoprefixer = require('autoprefixer');
let cssnano = require('cssnano');
let browserSync = require('browser-sync').create();
var uglify = require('gulp-uglify');
var eslint = require('gulp-eslint-new');

function styles(done) {
    return (
        gulp
            .src(paths.styles.src, { sourcemaps: true })

            .pipe(sass({
                outputStyle: 'expanded'
            }).on('error', sass.logError))
            .pipe(postcss([autoprefixer()]))
            .pipe(gulp.dest(paths.styles.dest))

            .pipe(sass({
                outputStyle: 'compressed'
            }).on('error', sass.logError))
            .pipe(postcss([autoprefixer(), cssnano()]))
            .pipe(rename({ suffix: '.min' }))

            .pipe(gulp.dest(paths.styles.dest, { sourcemaps: '.' }))

            .pipe(browserSync.stream())
    );
	done();
}
exports.styles = styles;

function scripts(done) {
    return (
        gulp
            .src(paths.scripts.src, { sourcemaps: true })

            .pipe(eslint({
                overrideConfigFile: true,
                overrideConfig: { languageOptions: { sourceType: 'script' }, rules: {
                    'quotes': [1, 'single'],
                    'semi': [1, 'always']
                } }
            }))
            .pipe(eslint.format())
            .pipe(eslint.failAfterError())
            .pipe( gulp.dest(paths.scripts.dest) )

    		.pipe( uglify() )
            .pipe(rename({ suffix: '.min' }))

    		.pipe( gulp.dest(paths.scripts.dest, { sourcemaps: '.' }) )

            .pipe(browserSync.stream())
    );
	done();
}
exports.scripts = scripts;

function serve(){
    browserSync.init({
        server: true
    });

    watch();
    gulp.watch('*.html').on('change', browserSync.reload);
}
exports.serve = serve;

function watch(){
    gulp.watch(paths.styles.src, gulp.series('styles'));
    gulp.watch(paths.scripts.src, gulp.series('scripts'));
}
exports.watch = watch;

// exports.build = gulp.parallel(styles, favicon, injectFaviconMarkups);

function start(){
    serve();
}
exports.default = start;
