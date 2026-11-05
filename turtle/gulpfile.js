const cleanCSS = require('gulp-clean-css');
const gulp = require('gulp');
const minHTML = require('gulp-htmlmin');
const rename = require('gulp-rename');
const replace = require('gulp-string-replace');
const zip = require('gulp-zip');

gulp.task('minify-css',() => {
  return gulp.src('./css/style.css')
    .pipe(cleanCSS())
    .pipe(gulp.dest('./dist'));
});
gulp.task('build-index', () => {
	return gulp.src('./index-dev.html')
		.pipe(replace('"css', '"dist'))
		.pipe(minHTML({'collapseWhitespace': true}))
		.pipe(rename('index.html'))
		.pipe(gulp.dest('.'));
});
gulp.task('indexes', () => {
	const indexFiles = require('./node-tools/indexFiles');
	indexFiles('./logo-scripts/basic/basic-256', 'lgo');
	indexFiles('./logo-scripts/basic/micro-a', 'lgo');
	indexFiles('./logo-scripts/basic/qbasic', 'lgo');
	indexFiles('./logo-scripts/cheerful-netherlands-logo-content', 'lgo');
	indexFiles('./logo-scripts/go-content', 'lgo');
	indexFiles('./logo-scripts/internal/command-procs', 'lgo');
	indexFiles('./logo-scripts/kojo-content', 'lgo');
	indexFiles('./logo-scripts/l-systems/0L', 'lgo');
	indexFiles('./logo-scripts/processing-content/js-processing', 'lgo');
	indexFiles('./logo-scripts/python-turtle-content', 'lgo');
	indexFiles('./logo-scripts/terrapin', 'lgo');
	indexFiles('./logo-scripts/texas-instruments-99-a4', 'lgo');
	indexFiles('./logo-scripts/turtle-graphics-fun', 'lgo');
	indexFiles('./tests/data/ada', 'txt');
	indexFiles('./tests/data/apex-salesforce', 'txt');
	indexFiles('./tests/data/asm-turtle', 'trt');
	indexFiles('./tests/data/basic/amos-basic', 'txt');
	indexFiles('./tests/data/basic/applesoft-basic', 'txt');
	indexFiles('./tests/data/basic/ansi-basic', 'txt');
	indexFiles('./tests/data/basic/atari-turbo-basic-xl', 'txt');
	indexFiles('./tests/data/basic/baby-basic', 'txt');
	indexFiles('./tests/data/basic/basic-256', 'txt');
	indexFiles('./tests/data/basic/basic-fusion', 'txt');
	indexFiles('./tests/data/basic/bazz-basic', 'txt');
	indexFiles('./tests/data/basic/basil', 'txt');
	indexFiles('./tests/data/basic/bbc-basic', 'txt');
	indexFiles('./tests/data/basic/chipmunk-basic', 'txt');
	indexFiles('./tests/data/basic/commodore-basic', 'txt');
	indexFiles('./tests/data/basic/free-basic', 'txt');
	indexFiles('./tests/data/basic/htbasic', 'txt');
	indexFiles('./tests/data/basic/liberty-basic', 'txt');
	indexFiles('./tests/data/basic/micro-a', 'txt');
	indexFiles('./tests/data/basic/misc-8-bit-basic-examples', 'txt');
	indexFiles('./tests/data/basic/pbasic', 'txt');
	indexFiles('./tests/data/basic/playbasic', 'txt');
	indexFiles('./tests/data/basic/qbasic', 'txt');
	indexFiles('./tests/data/basic/qbasic/gwbasic', 'txt');
	indexFiles('./tests/data/basic/qbasic/msxbasic', 'txt');
	indexFiles('./tests/data/basic/qbasic/qb64', 'txt');
	indexFiles('./tests/data/basic/pure-basic', 'txt');
	indexFiles('./tests/data/basic/sinclair-basic', 'txt');
	indexFiles('./tests/data/basic/small-visual-basic', 'txt');
	indexFiles('./tests/data/basic/tektronix-405x-basic', 'txt');
	indexFiles('./tests/data/basic/texas-instruments-99-4a', 'txt');
	indexFiles('./tests/data/basic/trs-80-basic', 'txt');
	indexFiles('./tests/data/basic/true-basic', 'txt');
	indexFiles('./tests/data/basic/ultimate-basic', 'txt');
	indexFiles('./tests/data/basic/vintage-basic', 'txt');
	indexFiles('./tests/data/basic/visual-basic-dot-net', 'txt');
	indexFiles('./tests/data/basic/visual-basic-for-applications', 'txt');
	indexFiles('./tests/data/batch', 'txt');
	indexFiles('./tests/data/bcpl', 'txt');
	indexFiles('./tests/data/beanShell', 'txt');
	indexFiles('./tests/data/c', 'txt');
	indexFiles('./tests/data/c++', 'txt');
	indexFiles('./tests/data/c-sharp', 'txt');
	indexFiles('./tests/data/cobol', 'txt');
	indexFiles('./tests/data/css', 'txt');
	indexFiles('./tests/data/dart', 'txt');
	indexFiles('./tests/data/elm', 'txt');
	indexFiles('./tests/data/f-sharp', 'txt');
	indexFiles('./tests/data/forth', 'txt');
	indexFiles('./tests/data/gleam', 'txt');
	indexFiles('./tests/data/groovy', 'txt');
	indexFiles('./tests/data/haskell', 'txt');
	indexFiles('./tests/data/holy-c', 'txt');
	indexFiles('./tests/data/hpgl', 'txt');
	indexFiles('./tests/data/jai', 'txt');
	indexFiles('./tests/data/java', 'txt');
	indexFiles('./tests/data/javascript-2d-canvas', 'txt');
	indexFiles('./tests/data/javascript-processing', 'txt');
	indexFiles('./tests/data/joss', 'txt');
	indexFiles('./tests/data/kojo', 'txt');
	indexFiles('./tests/data/kotlin', 'txt');
	indexFiles('./tests/data/l-systems/cgjennings', 'txt');
	indexFiles('./tests/data/l-systems/fractint', 'txt');
	indexFiles('./tests/data/l-systems/0L', 'txt');
	indexFiles('./tests/data/lisp/arc', 'txt');
	indexFiles('./tests/data/logo-scripts/cheerful-netherlands-logo', 'txt');
	indexFiles('./tests/data/logo-scripts/code-heart-turtlescript', 'txt');
	indexFiles('./tests/data/logo-scripts/fms-logo', 'lgo');
	indexFiles('./tests/data/logo-scripts/german-logo', 'lgo');
	indexFiles('./tests/data/logo-scripts/kturtle', 'txt');
	indexFiles('./tests/data/logo-scripts/logo-3d', 'txt');
	indexFiles('./tests/data/logo-scripts/logo-interpreter', 'txt');
	indexFiles('./tests/data/logo-scripts/lorincz-web-logo', 'txt');
	indexFiles('./tests/data/logo-scripts/papert', 'txt');
	indexFiles('./tests/data/logo-scripts/sea-turtle', 'txt');
	indexFiles('./tests/data/logo-scripts/sonic-webturtle', 'txt');
	indexFiles('./tests/data/logo-scripts/super-logo', 'txt');
	indexFiles('./tests/data/logo-scripts/terrapin', 'txt');
	indexFiles('./tests/data/logo-scripts/turtleSpaces', 'txt');
	indexFiles('./tests/data/lua', 'txt');
	indexFiles('./tests/data/math/julia', 'txt');
	indexFiles('./tests/data/math/matlab', 'txt');
	indexFiles('./tests/data/ml', 'txt');
	indexFiles('./tests/data/ml/ocaml', 'txt');
	indexFiles('./tests/data/modula-2', 'txt');
	indexFiles('./tests/data/odin', 'txt');
	indexFiles('./tests/data/osmosian-plain-english', 'txt');
	indexFiles('./tests/data/pascal', 'txt');
	indexFiles('./tests/data/pascal/turing', 'txt');
	indexFiles('./tests/data/perl', 'txt');
	indexFiles('./tests/data/php', 'txt');
	indexFiles('./tests/data/pitrified-go-turtle', 'txt');
	indexFiles('./tests/data/pitrified-go-turtle/go', 'txt');
	indexFiles('./tests/data/pov-ray', 'txt');
	indexFiles('./tests/data/processing', 'txt');
	indexFiles('./tests/data/prolog', 'txt');
	indexFiles('./tests/data/ruby', 'txt');
	indexFiles('./tests/data/rust-turtle', 'txt');
	indexFiles('./tests/data/shaders/glsl', 'txt');
	indexFiles('./tests/data/shaders/hlsl', 'txt');
	indexFiles('./tests/data/shaders/wgsl', 'txt');
	indexFiles('./tests/data/sugarlabs-turtle-blocks', 'json');
	indexFiles('./tests/data/sugarlabs-turtle-blocks/html', 'html');
	indexFiles('./tests/data/swift', 'txt');
	indexFiles('./tests/data/turtle-graphics-fun', 'txt');
	indexFiles('./tests/data/turtletoy-net', 'txt');
	indexFiles('./tests/data/verse', 'txt');
	indexFiles('./tests/data/zig', 'txt');
	return Promise.resolve();
});
gulp.task('js-filenames', () => {
	const printJSFilenames = require('./node-tools/printJSFilenames');
	return printJSFilenames();
});
gulp.task('zip', () => {
	const examples = require('./json/scriptExamples.json');
	// Based on an answer at:
	// https://stackoverflow.com/questions/22685174/how-to-zip-up-zip-files-using-gulp-zip
	// we finally merge them (the zips), zip them again, and output.
	return gulp.src(examples.map(e => `./logo-scripts/${e.filename}`), {base:"./logo-scripts"})
		.pipe(zip('scriptExamples.zip'))
		.pipe(gulp.dest('./dist'));
});