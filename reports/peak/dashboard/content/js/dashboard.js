/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.97600882875102, "KoPercent": 0.023991171248980377};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9997285190715353, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9981955972573078, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [0.9981778425655977, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 20841, 5, 0.023991171248980377, 159.62233098219855, 85, 3636, 97.0, 396.90000000000146, 585.9500000000007, 830.0, 69.69278460144261, 1817.412115155196, 17.768616751131116], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 2771, 5, 0.18044027426921688, 529.4709491158416, 0, 3636, 429.0, 827.0, 861.4000000000001, 1403.5200000000018, 9.238298766115348, 1726.9687143426588, 6.5753283080010805], "isController": true}, {"data": ["T06 Checkout", 2510, 0, 0.0, 297.239043824701, 174, 1519, 288.0, 311.0, 320.0, 577.7799999999997, 9.049251724224955, 38.038456249707075, 5.091573678619971], "isController": true}, {"data": ["T04 View product details", 2659, 0, 0.0, 98.7254606995112, 0, 733, 96.0, 103.0, 106.0, 297.60000000000036, 9.173109232101398, 12.726718119866215, 1.7212112411123643], "isController": true}, {"data": ["05 GET cart page", 2583, 0, 0.0, 98.81339527681001, 85, 1229, 96.0, 103.0, 106.0, 119.15999999999985, 9.137152802343186, 12.865671688401157, 1.606140141036888], "isController": false}, {"data": ["04 GET product details", 2620, 0, 0.0, 100.19503816793902, 86, 733, 96.0, 104.0, 106.0, 299.15999999999985, 9.122626202132327, 12.845079195145859, 1.737218856851371], "isController": false}, {"data": ["T05 Add to cart", 2619, 0, 0.0, 97.45513554791911, 0, 1229, 96.0, 103.0, 106.0, 118.80000000000018, 9.126516730204973, 12.674053584527435, 1.5822186905417366], "isController": true}, {"data": ["06a GET checkout information", 2546, 0, 0.0, 97.50864100549883, 85, 455, 96.0, 103.0, 105.0, 115.0, 9.112187998826082, 12.830612783234791, 1.7174338708724937], "isController": false}, {"data": ["06b GET checkout overview", 2513, 0, 0.0, 98.7616394747313, 85, 755, 96.0, 103.0, 105.0, 130.4600000000014, 9.077674988169763, 12.782144943883134, 1.710928977262465], "isController": false}, {"data": ["03 GET product list", 2661, 0, 0.0, 106.75836151822617, 86, 716, 96.0, 105.0, 124.80000000000018, 324.3800000000001, 9.17257259465571, 12.915303649725617, 1.6571542285266665], "isController": false}, {"data": ["06c GET checkout complete", 2473, 0, 0.0, 102.77800242620299, 86, 1314, 96.0, 104.0, 107.0, 318.7799999999993, 9.069704326905445, 12.770990309572884, 1.7094266944265144], "isController": false}, {"data": ["01 GET home page", 2744, 5, 0.18221574344023322, 534.6807580174916, 199, 3636, 430.0, 828.0, 862.0, 1405.9500000000016, 9.175999277691018, 1732.2008853666805, 6.59524948084042], "isController": false}, {"data": ["02 GET products page after login", 2701, 0, 0.0, 113.69122547204726, 86, 1517, 96.0, 108.0, 298.9000000000001, 339.7600000000002, 9.182421153904995, 12.929100664119204, 1.6589335092504138], "isController": false}, {"data": ["T03 Search product (browse list)", 2700, 0, 0.0, 105.21629629629616, 0, 716, 96.0, 105.0, 120.0, 324.0, 9.18532932807615, 12.746451741300302, 1.6354889497511456], "isController": true}, {"data": ["T02 Login", 2735, 0, 0.0, 112.27787934186458, 0, 1517, 96.0, 108.0, 298.0, 335.6799999999985, 9.228236040395043, 12.832079950771494, 1.6464847769955429], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 2,949 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 20.0, 0.004798234249796075], "isController": false}, {"data": ["The operation lasted too long: It took 3,636 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 20.0, 0.004798234249796075], "isController": false}, {"data": ["The operation lasted too long: It took 2,323 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 20.0, 0.004798234249796075], "isController": false}, {"data": ["The operation lasted too long: It took 2,251 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 20.0, 0.004798234249796075], "isController": false}, {"data": ["The operation lasted too long: It took 2,183 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 20.0, 0.004798234249796075], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 20841, 5, "The operation lasted too long: It took 2,949 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,636 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,323 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,251 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,183 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["01 GET home page", 2744, 5, "The operation lasted too long: It took 2,949 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,636 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,323 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,251 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,183 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
